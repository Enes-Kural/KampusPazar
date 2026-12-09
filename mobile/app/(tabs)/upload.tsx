import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { api } from '../../src/lib/api';
import { NOTE_TYPES } from '../../src/lib/edu';
import type { CampusUnit, CourseItem, DepartmentItem } from '../../src/types';

type PickedAsset = {
  uri: string;
  name: string;
  mimeType: string;
};

export default function UploadScreen() {
  const [units, setUnits] = useState<CampusUnit[]>([]);
  const [depts, setDepts] = useState<DepartmentItem[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);

  const [unit, setUnit] = useState<CampusUnit | null>(null);
  const [dept, setDept] = useState<DepartmentItem | null>(null);
  const [course, setCourse] = useState<CourseItem | null>(null);
  const [pickerModal, setPickerModal] = useState<'unit' | 'dept' | 'course' | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [noteType, setNoteType] = useState<string>('el_yazisi');
  const [term, setTerm] = useState('2025-Güz');
  const [price, setPrice] = useState('2');
  const [copyrightAck, setCopyrightAck] = useState(false);
  const [assets, setAssets] = useState<PickedAsset[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.units().then((r) => setUnits(r.items)).catch(() => {});
  }, []);

  useEffect(() => {
    api.departments(unit?.id).then((r) => setDepts(r.items)).catch(() => {});
  }, [unit]);

  useEffect(() => {
    api.courses(dept?.id, unit?.id).then((r) => setCourses(r.items)).catch(() => {});
  }, [dept, unit]);

  async function pickPdf() {
    const res = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
      multiple: false,
      copyToCacheDirectory: true,
    });
    if (res.canceled || !res.assets.length) return;
    const f = res.assets[0];
    setAssets([{ uri: f.uri, name: f.name || 'not.pdf', mimeType: 'application/pdf' }]);
  }

  async function pickPhotos() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('İzin Gerekli', 'Galeri izni olmadan fotoğraf seçilemez.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.85,
    });
    if (res.canceled || !res.assets.length) return;
    setAssets(
      res.assets.map((a, idx) => ({
        uri: a.uri,
        name: a.fileName || `sayfa_${idx + 1}.jpg`,
        mimeType: a.mimeType || 'image/jpeg',
      })),
    );
  }

  async function takePhoto() {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('İzin Gerekli', 'Kamera izni olmadan fotoğraf çekilemez.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({ quality: 0.85 });
    if (res.canceled || !res.assets.length) return;
    const a = res.assets[0];
    setAssets((prev) => [
      ...prev.filter((x) => x.mimeType !== 'application/pdf'),
      { uri: a.uri, name: `defter_${prev.length + 1}.jpg`, mimeType: a.mimeType || 'image/jpeg' },
    ]);
  }

  async function submit() {
    if (!title.trim() || !dept || !course) {
      Alert.alert('Eksik Bilgi', 'Başlık, bölüm ve ders seçimi zorunludur.');
      return;
    }
    if (!assets.length) {
      Alert.alert('Dosya Seçilmedi', 'Lütfen PDF seç veya defter fotoğrafı çek.');
      return;
    }
    if (!copyrightAck) {
      Alert.alert('Telif Beyanı', 'Telif ve özgünlük beyanını onaylamalısın.');
      return;
    }

    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('title', title.trim());
      fd.append('description', description.trim());
      fd.append('note_type', noteType);
      fd.append('term', term.trim());
      fd.append('price_credits', String(Math.min(10, Math.max(0, Number(price) || 1))));
      if (unit) fd.append('unit_id', String(unit.id));
      fd.append('dept_id', String(dept.id));
      fd.append('course_id', String(course.id));
      fd.append('copyright_ack', 'true');
      fd.append('is_handwritten', 'true');

      for (const a of assets) {
        fd.append('files', { uri: a.uri, name: a.name, type: a.mimeType } as any);
      }

      const res = await api.uploadNote(fd);
      Alert.alert(
        'Yüklendi',
        `Notun (${res.pageCount} sayfa) moderasyon onayına gönderildi. Onaylandığında +2 kredi kazanacaksın.`,
      );
      setTitle('');
      setDescription('');
      setAssets([]);
      setCopyrightAck(false);
    } catch (e: any) {
      Alert.alert('Yükleme Hatası', e.message || 'Not yüklenemedi.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Text style={styles.label}>Not Başlığı *</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
        placeholder="Örn. Veri Yapıları Vize 1 El Yazısı"
      />

      <Text style={styles.label}>Fakülte / MYO</Text>
      <Pressable style={styles.selector} onPress={() => setPickerModal('unit')}>
        <Text style={styles.selectorText}>{unit ? unit.name : 'Fakülte / MYO Seç (opsiyonel)'}</Text>
      </Pressable>

      <Text style={styles.label}>Bölüm / Program *</Text>
      <Pressable style={styles.selector} onPress={() => setPickerModal('dept')}>
        <Text style={styles.selectorText}>{dept ? dept.name : 'Bölüm Seç *'}</Text>
      </Pressable>

      <Text style={styles.label}>Ders *</Text>
      <Pressable style={styles.selector} onPress={() => setPickerModal('course')}>
        <Text style={styles.selectorText}>
          {course ? `${course.code} — ${course.name}` : 'Ders Seç *'}
        </Text>
      </Pressable>

      <Text style={styles.label}>Not Türü</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
        {NOTE_TYPES.map((t) => (
          <Pressable
            key={t.value}
            onPress={() => setNoteType(t.value)}
            style={[styles.pill, noteType === t.value && styles.pillActive]}
          >
            <Text style={[styles.pillText, noteType === t.value && styles.pillTextActive]}>
              {t.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>Dönem</Text>
          <TextInput style={styles.input} value={term} onChangeText={setTerm} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>Fiyat (0-10 Kredi)</Text>
          <TextInput style={styles.input} value={price} onChangeText={setPrice} keyboardType="number-pad" />
        </View>
      </View>

      <Text style={styles.label}>Kısa Açıklama</Text>
      <TextInput
        style={[styles.input, { height: 70, textAlignVertical: 'top' }]}
        value={description}
        onChangeText={setDescription}
        multiline
        placeholder="Kapsadığı konular..."
      />

      <Text style={styles.label}>Dosya / Defter Fotoğrafı *</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
        <Pressable style={styles.fileBtn} onPress={pickPdf}>
          <Text style={styles.fileBtnText}>PDF Seç</Text>
        </Pressable>
        <Pressable style={styles.fileBtn} onPress={pickPhotos}>
          <Text style={styles.fileBtnText}>Galeri (Foto)</Text>
        </Pressable>
        <Pressable style={styles.fileBtn} onPress={takePhoto}>
          <Text style={styles.fileBtnText}>Kamera</Text>
        </Pressable>
      </View>
      {assets.length > 0 && (
        <Text style={styles.selectedFiles}>
          {assets.length} dosya seçildi ({assets.map((a) => a.name).join(', ')})
        </Text>
      )}

      <View style={styles.ackBox}>
        <Switch value={copyrightAck} onValueChange={setCopyrightAck} />
        <Text style={styles.ackText}>
          Yalnızca kendi el yazısı/özgün ders notumu yüklüyorum. Kitap ve hoca slaytı yasaktır.
        </Text>
      </View>

      <Pressable style={styles.submitBtn} onPress={submit} disabled={busy}>
        {busy ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitText}>Notu Yükle (+2 Kredi)</Text>
        )}
      </Pressable>

      {/* Seçim Modalı */}
      <Modal visible={pickerModal !== null} animationType="slide">
        <View style={{ flex: 1, padding: 16, paddingTop: 48, backgroundColor: '#fff' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
            <Text style={{ fontSize: 18, fontWeight: '700' }}>
              {pickerModal === 'unit' ? 'Fakülte / MYO Seç' : pickerModal === 'dept' ? 'Bölüm Seç' : 'Ders Seç'}
            </Text>
            <Pressable onPress={() => setPickerModal(null)}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: '#0f172a' }}>Kapat</Text>
            </Pressable>
          </View>
          <ScrollView>
            {pickerModal === 'unit' &&
              units.map((u) => (
                <Pressable
                  key={u.id}
                  style={styles.modalRow}
                  onPress={() => {
                    setUnit(u);
                    setDept(null);
                    setCourse(null);
                    setPickerModal(null);
                  }}
                >
                  <Text style={styles.modalRowText}>{u.name}</Text>
                </Pressable>
              ))}
            {pickerModal === 'dept' &&
              depts.map((d) => (
                <Pressable
                  key={d.id}
                  style={styles.modalRow}
                  onPress={() => {
                    setDept(d);
                    setCourse(null);
                    setPickerModal(null);
                  }}
                >
                  <Text style={styles.modalRowText}>{d.name}</Text>
                </Pressable>
              ))}
            {pickerModal === 'course' &&
              courses.map((c) => (
                <Pressable
                  key={c.id}
                  style={styles.modalRow}
                  onPress={() => {
                    setCourse(c);
                    setPickerModal(null);
                  }}
                >
                  <Text style={styles.modalRowText}>
                    {c.code} — {c.name}
                  </Text>
                </Pressable>
              ))}
          </ScrollView>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  label: { fontSize: 12, fontWeight: '700', color: '#334155', marginTop: 12 },
  input: { marginTop: 5, backgroundColor: '#fff', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  selector: { marginTop: 5, backgroundColor: '#fff', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 12 },
  selectorText: { fontSize: 14, color: '#0f172a' },
  pill: { marginRight: 8, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 99, borderWidth: 1, borderColor: '#cbd5e1', backgroundColor: '#fff' },
  pillActive: { backgroundColor: '#0f172a', borderColor: '#0f172a' },
  pillText: { fontSize: 12, color: '#334155', fontWeight: '600' },
  pillTextActive: { color: '#fff' },
  fileBtn: { flex: 1, minWidth: 96, backgroundColor: '#e2e8f0', borderRadius: 10, paddingVertical: 11, alignItems: 'center' },
  fileBtnText: { fontSize: 12, fontWeight: '700', color: '#0f172a' },
  selectedFiles: { marginTop: 8, fontSize: 12, color: '#065f46', fontWeight: '600' },
  ackBox: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16, backgroundColor: '#fffbeb', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#fde68a' },
  ackText: { flex: 1, fontSize: 12, color: '#92400e' },
  submitBtn: { marginTop: 18, backgroundColor: '#0f172a', borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  submitText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  modalRow: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  modalRowText: { fontSize: 15, color: '#0f172a' },
});
