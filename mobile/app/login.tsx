import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { API_BASE, api } from '../src/lib/api';
import { isEduTr, parseStudentEmail } from '../src/lib/edu';
import { useAuth } from '../src/context/AuthContext';

export default function LoginScreen() {
  const router = useRouter();
  const { signInWithToken } = useAuth();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [infoMsg, setInfoMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const parsed = useMemo(() => parseStudentEmail(email), [email]);

  async function requestCode() {
    if (!privacyAccepted) {
      Alert.alert('KVKK Bilgilendirmesi', 'Devam etmek için aydınlatma metnini okuyup onaylamalısın.');
      return;
    }
    if (!isEduTr(email)) {
      Alert.alert('Geçersiz E-posta', 'Yalnızca .edu.tr uzantılı öğrenci e-postası kabul edilir.');
      return;
    }
    setBusy(true);
    try {
      const res = await api.requestOtp(email, privacyAccepted);
      setStep('code');
      setInfoMsg(`${res.univName} e-postana 6 haneli kod gönderildi.`);
    } catch (e: any) {
      Alert.alert('Hata', e.message || 'Kod gönderilemedi.');
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode() {
    setBusy(true);
    try {
      const res = await api.verifyOtp(email, code, privacyAccepted);
      await signInWithToken(res.token, res.user);
      router.replace('/(tabs)');
    } catch (e: any) {
      Alert.alert('Doğrulama Hatası', e.message || 'Kod hatalı.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
      >
        <View style={styles.card}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Gümüşhane Üniversitesi &amp; MYO</Text>
          </View>
          <Text style={styles.title}>Kampüs Pazar</Text>
          <Text style={styles.subtitle}>
            Öğrenci e-postanla giriş yap, ders notlarını keşfet ve kredi kazan.
          </Text>

          {step === 'email' ? (
            <>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="ornek@ogr.gumushane.edu.tr"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="go"
                onSubmitEditing={requestCode}
              />
              {parsed.isGumushane && (
                <View style={styles.detected}>
                  <Text style={styles.detectedText}>
                    Gümüşhane Üni. doğrulandı
                    {parsed.studentNo ? ` · No: ${parsed.studentNo}` : ''}
                    {parsed.entryYear ? ` (${parsed.entryYear})` : ''}
                  </Text>
                </View>
              )}
              <View style={styles.privacyRow}>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: privacyAccepted }}
                  onPress={() => setPrivacyAccepted((accepted) => !accepted)}
                  style={[styles.checkbox, privacyAccepted && styles.checkboxChecked]}
                >
                  {privacyAccepted && <Text style={styles.checkmark}>✓</Text>}
                </Pressable>
                <Text style={styles.privacyText}>
                  <Text
                    style={styles.privacyLink}
                    onPress={() => Linking.openURL(`${API_BASE}/kvkk`).catch(() => {
                      Alert.alert('Açılamadı', 'KVKK aydınlatma metnine şu anda ulaşılamıyor.');
                    })}
                  >
                    KVKK Aydınlatma Metni
                  </Text>
                  {' '}’ni okudum ve bilgilendirildim.
                </Text>
              </View>
              <Pressable style={styles.btn} onPress={requestCode} disabled={busy}>
                {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Kod Gönder</Text>}
              </Pressable>
            </>
          ) : (
            <>
              <Text style={styles.helper}>{email} adresine gönderilen 6 haneli kod:</Text>
              <TextInput
                style={[styles.input, styles.codeInput]}
                value={code}
                onChangeText={setCode}
                placeholder="000000"
                keyboardType="number-pad"
                maxLength={6}
              />
              <Pressable style={styles.btn} onPress={verifyCode} disabled={busy}>
                {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Giriş Yap</Text>}
              </Pressable>
              <Pressable
                onPress={() => {
                  setStep('email');
                  setCode('');
                  setInfoMsg('');
                }}
              >
                <Text style={styles.link}>E-postayı değiştir</Text>
              </Pressable>
            </>
          )}
          {!!infoMsg && (
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>{infoMsg}</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7faf8' },
  scroll: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  card: { backgroundColor: '#fff', borderRadius: 28, padding: 24, borderWidth: 1, borderColor: '#e5eee9', shadowColor: '#142b24', shadowOpacity: 0.08, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 3 },
  badge: { alignSelf: 'flex-start', backgroundColor: '#eef7f2', paddingHorizontal: 11, paddingVertical: 5, borderRadius: 99 },
  badgeText: { color: '#173b35', fontSize: 11, fontWeight: '800' },
  title: { fontSize: 28, fontWeight: '900', color: '#173b35', marginTop: 14 },
  subtitle: { fontSize: 13, color: '#64748b', marginTop: 4, marginBottom: 18 },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, backgroundColor: '#fff' },
  codeInput: { textAlign: 'center', fontSize: 22, fontWeight: '700', letterSpacing: 8, marginTop: 8 },
  detected: { marginTop: 8, backgroundColor: '#f0fdf4', borderRadius: 10, padding: 10, borderWidth: 1, borderColor: '#bbf7d0' },
  detectedText: { color: '#166534', fontSize: 12, fontWeight: '600' },
  privacyRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 14 },
  checkbox: { width: 21, height: 21, borderWidth: 1, borderColor: '#b8c9c0', borderRadius: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  checkboxChecked: { backgroundColor: '#173b35', borderColor: '#173b35' },
  checkmark: { color: '#fff', fontSize: 14, fontWeight: '800', lineHeight: 18 },
  privacyText: { flex: 1, fontSize: 12, lineHeight: 19, color: '#64748b' },
  privacyLink: { color: '#17634d', fontWeight: '700', textDecorationLine: 'underline' },
  btn: { marginTop: 14, backgroundColor: '#173b35', borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  helper: { fontSize: 12, color: '#475569' },
  link: { textAlign: 'center', marginTop: 14, fontSize: 12, color: '#475569', fontWeight: '600' },
  infoBox: { marginTop: 14, backgroundColor: '#fffbeb', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#fde68a' },
  infoText: { color: '#92400e', fontSize: 12, fontWeight: '600' },
});

