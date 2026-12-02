import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '../src/lib/api';
import { isEduTr, parseStudentEmail } from '../src/lib/edu';
import { useAuth } from '../src/context/AuthContext';

export default function LoginScreen() {
  const router = useRouter();
  const { signInWithToken } = useAuth();
  const [email, setEmail] = useState('ornek@ogr.gumushane.edu.tr');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [infoMsg, setInfoMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const parsed = useMemo(() => parseStudentEmail(email), [email]);

  async function requestCode() {
    if (!isEduTr(email)) {
      Alert.alert('Geçersiz E-posta', 'Yalnızca .edu.tr uzantılı öğrenci e-postası kabul edilir.');
      return;
    }
    setBusy(true);
    try {
      const res = await api.requestOtp(email);
      setStep('code');
      setInfoMsg(
        res.devCode
          ? `Geliştirme kodu: ${res.devCode}`
          : `${res.univName} e-postana 6 haneli kod gönderildi.`,
      );
    } catch (e: any) {
      Alert.alert('Hata', e.message || 'Kod gönderilemedi.');
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode() {
    setBusy(true);
    try {
      const res = await api.verifyOtp(email, code);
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
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f8fafc' },
  card: { backgroundColor: '#fff', borderRadius: 24, padding: 22, borderWidth: 1, borderColor: '#e2e8f0' },
  badge: { alignSelf: 'flex-start', backgroundColor: '#ecfdf5', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  badgeText: { color: '#065f46', fontSize: 11, fontWeight: '700' },
  title: { fontSize: 24, fontWeight: '800', color: '#0f172a', marginTop: 12 },
  subtitle: { fontSize: 13, color: '#64748b', marginTop: 4, marginBottom: 18 },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, backgroundColor: '#fff' },
  codeInput: { textAlign: 'center', fontSize: 22, fontWeight: '700', letterSpacing: 8, marginTop: 8 },
  detected: { marginTop: 8, backgroundColor: '#f0fdf4', borderRadius: 10, padding: 10, borderWidth: 1, borderColor: '#bbf7d0' },
  detectedText: { color: '#166534', fontSize: 12, fontWeight: '600' },
  btn: { marginTop: 14, backgroundColor: '#0f172a', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  helper: { fontSize: 12, color: '#475569' },
  link: { textAlign: 'center', marginTop: 14, fontSize: 12, color: '#475569', fontWeight: '600' },
  infoBox: { marginTop: 14, backgroundColor: '#fffbeb', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#fde68a' },
  infoText: { color: '#92400e', fontSize: 12, fontWeight: '600' },
});

