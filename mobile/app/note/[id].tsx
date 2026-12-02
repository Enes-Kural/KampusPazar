import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { absUrl, api } from '../../src/lib/api';
import { NOTE_TYPE_LABEL } from '../../src/lib/edu';
import { useAuth } from '../../src/context/AuthContext';
import { avgRating, type NoteDetail } from '../../src/types';

export default function NoteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { refresh } = useAuth();

  const [note, setNote] = useState<NoteDetail | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [score, setScore] = useState(0);
  const [comment, setComment] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getNote(Number(id));
      setNote(res.note);
      setPreviewUrl(res.previewUrl);
      if (res.note.my_rating) setScore(res.note.my_rating);
    } catch (e: any) {
      Alert.alert('Hata', e.message || 'Not yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDownload() {
    if (!note) return;
    setBusy(true);
    try {
      const res = await api.purchaseNote(note.id);
      await refresh();
      await load();
      await Linking.openURL(absUrl(res.url));
    } catch (e: any) {
      Alert.alert('İndirme Başarısız', e.message || 'Kredi yetersiz olabilir.');
    } finally {
      setBusy(false);
    }
  }

  async function handleBookmark() {
    if (!note) return;
    const res = await api.toggleBookmark(note.id);
    setNote({ ...note, is_bookmarked: res.bookmarked });
  }

  async function handleRate() {
    if (!note || !score) return;
    try {
      await api.rateNote(note.id, score, comment);
      setComment('');
      Alert.alert('Teşekkürler', 'Değerlendirmen kaydedildi.');
      load();
    } catch (e: any) {
      Alert.alert('Hata', e.message);
    }
  }

  async function handleReport() {
    if (!note) return;
    Alert.alert('Telif / Sorun Bildir', 'Bu notu telif veya kalite ihlali nedeniyle bildirmek istiyor musun?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Telif Bildir',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.reportNote(note.id, 'telif', 'Mobil uygulamadan bildirildi');
            Alert.alert('Bildirildi', 'Moderasyon ekibine iletildi.');
          } catch (e: any) {
            Alert.alert('Bilgi', e.message);
          }
        },
      },
    ]);
  }

  if (loading || !note) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0f172a" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <View style={styles.card}>
        <Text style={styles.unit}>{note.units?.name ?? 'Gümüşhane Üniversitesi'}</Text>
        <Text style={styles.course}>
          {note.courses?.code} · {note.courses?.name}
        </Text>
        <Text style={styles.title}>{note.title}</Text>
        {!!note.description && <Text style={styles.desc}>{note.description}</Text>}

        <Text style={styles.meta}>
          {NOTE_TYPE_LABEL[note.note_type ?? 'el_yazisi'] ?? 'Not'} · {note.term ?? 'Güncel'} ·{' '}
          {note.page_count ?? '?'} sayfa · ★ {avgRating(note) || '—'} ({note.rating_count})
        </Text>

        <View style={styles.actionsRow}>
          <Pressable style={styles.smallBtn} onPress={handleBookmark}>
            <Text style={styles.smallBtnText}>
              {note.is_bookmarked ? '★ Kaydedildi' : '☆ Kaydet'}
            </Text>
          </Pressable>
          <Pressable style={[styles.smallBtn, { borderColor: '#fecdd3' }]} onPress={handleReport}>
            <Text style={[styles.smallBtnText, { color: '#be123c' }]}>Bildir</Text>
          </Pressable>
        </View>

        {previewUrl && (
          <Pressable
            style={styles.previewBtn}
            onPress={() => Linking.openURL(absUrl(previewUrl))}
          >
            <Text style={styles.previewBtnText}>Filigranlı Önizlemeyi Aç (İlk 3 Sayfa PDF)</Text>
          </Pressable>
        )}

        <Pressable style={styles.downloadBtn} onPress={handleDownload} disabled={busy}>
          <Text style={styles.downloadBtnText}>
            {busy
              ? 'Hazırlanıyor…'
              : note.is_owner || note.has_purchased
                ? 'İndir (Ücretsiz)'
                : note.price_credits === 0
                  ? 'Ücretsiz İndir'
                  : `${note.price_credits} Kredi ile İndir`}
          </Text>
        </Pressable>
      </View>

      {note.has_purchased && !note.is_owner && (
        <View style={[styles.card, { marginTop: 14 }]}>
          <Text style={styles.sectionTitle}>Notu Puanla</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
            {[1, 2, 3, 4, 5].map((s) => (
              <Pressable key={s} onPress={() => setScore(s)}>
                <Text style={{ fontSize: 24, color: s <= score ? '#f59e0b' : '#cbd5e1' }}>★</Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            style={styles.input}
            value={comment}
            onChangeText={setComment}
            placeholder="Kısa yorumun (opsiyonel)..."
          />
          <Pressable style={styles.rateBtn} onPress={handleRate}>
            <Text style={styles.rateBtnText}>Puanı Kaydet</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { flex: 1, backgroundColor: '#f8fafc' },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#e2e8f0' },
  unit: { fontSize: 11, fontWeight: '700', color: '#065f46' },
  course: { fontSize: 12, color: '#64748b', marginTop: 4 },
  title: { fontSize: 20, fontWeight: '800', color: '#0f172a', marginTop: 4 },
  desc: { fontSize: 13, color: '#475569', marginTop: 8 },
  meta: { fontSize: 12, color: '#64748b', marginTop: 10 },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 14 },
  smallBtn: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  smallBtnText: { fontSize: 12, fontWeight: '600', color: '#334155' },
  previewBtn: { marginTop: 14, borderRadius: 12, borderWidth: 1, borderColor: '#0f172a', paddingVertical: 12, alignItems: 'center' },
  previewBtnText: { fontSize: 13, fontWeight: '700', color: '#0f172a' },
  downloadBtn: { marginTop: 10, borderRadius: 12, backgroundColor: '#0f172a', paddingVertical: 14, alignItems: 'center' },
  downloadBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#0f172a' },
  input: { marginTop: 10, borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, fontSize: 13 },
  rateBtn: { marginTop: 10, backgroundColor: '#0f172a', borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  rateBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },
});
