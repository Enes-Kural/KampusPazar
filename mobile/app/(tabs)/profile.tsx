import { useCallback, useEffect, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '../../src/lib/api';
import { useAuth } from '../../src/context/AuthContext';
import type { CreditLedgerItem, NoteCard } from '../../src/types';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut, refresh } = useAuth();
  const [myNotes, setMyNotes] = useState<NoteCard[]>([]);
  const [ledger, setLedger] = useState<CreditLedgerItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.profile();
      setMyNotes(res.myNotes);
      setLedger(res.ledger);
      await refresh();
    } catch {
      // yoksay
    } finally {
      setRefreshing(false);
    }
  }, [refresh]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            load();
          }}
        />
      }
    >
      <View style={styles.heroCard}>
        <Text style={styles.uniTag}>
          {user?.univ_name} {user?.student_no ? `· ${user.student_no}` : ''}
        </Text>
        <Text style={styles.name}>{user?.full_name || user?.email}</Text>
        <Text style={styles.email}>{user?.email}</Text>

        <View style={styles.creditBox}>
          <Text style={styles.creditLabel}>Kredi Bakiyen</Text>
          <Text style={styles.creditVal}>{user?.credits ?? 0} Kredi</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Yüklediğim Notlar ({myNotes.length})</Text>
      {myNotes.map((n) => (
        <Pressable key={n.id} style={styles.rowCard} onPress={() => router.push(`/note/${n.id}`)}>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>{n.title}</Text>
            <Text style={styles.rowSub}>
              {n.courses?.code} · {n.status === 'approved' ? 'Yayında' : n.status === 'pending' ? 'Bekliyor' : 'Reddedildi'}
            </Text>
          </View>
          <Text style={styles.rowBadge}>{n.download_count} indirme</Text>
        </Pressable>
      ))}
      {myNotes.length === 0 && <Text style={styles.empty}>Henüz yüklediğin not yok.</Text>}

      <Text style={styles.sectionTitle}>Son Kredi Hareketleri</Text>
      {ledger.slice(0, 10).map((l) => (
        <View key={l.id} style={styles.ledgerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.ledgerReason}>{l.reason}</Text>
            {l.note_title && <Text style={styles.rowSub}>{l.note_title}</Text>}
          </View>
          <Text style={[styles.ledgerDelta, { color: l.delta >= 0 ? '#047857' : '#be123c' }]}>
            {l.delta >= 0 ? `+${l.delta}` : l.delta} kr
          </Text>
        </View>
      ))}

      <Pressable
        style={styles.logoutBtn}
        onPress={async () => {
          await signOut();
          router.replace('/login');
        }}
      >
        <Text style={styles.logoutText}>Çıkış Yap</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  heroCard: { backgroundColor: '#fff', borderRadius: 20, padding: 18, borderWidth: 1, borderColor: '#e2e8f0' },
  uniTag: { fontSize: 11, fontWeight: '700', color: '#065f46' },
  name: { fontSize: 20, fontWeight: '800', color: '#0f172a', marginTop: 4 },
  email: { fontSize: 12, color: '#64748b', marginTop: 2 },
  creditBox: { marginTop: 14, backgroundColor: '#fffbeb', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#fde68a', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  creditLabel: { fontSize: 12, fontWeight: '700', color: '#92400e' },
  creditVal: { fontSize: 18, fontWeight: '800', color: '#78350f' },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#0f172a', marginTop: 22, marginBottom: 8 },
  rowCard: { backgroundColor: '#fff', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#e2e8f0', flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  rowTitle: { fontSize: 14, fontWeight: '600', color: '#0f172a' },
  rowSub: { fontSize: 11, color: '#64748b', marginTop: 2 },
  rowBadge: { fontSize: 11, fontWeight: '700', color: '#334155' },
  ledgerRow: { backgroundColor: '#fff', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#e2e8f0', flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  ledgerReason: { fontSize: 13, fontWeight: '600', color: '#0f172a' },
  ledgerDelta: { fontSize: 13, fontWeight: '800' },
  empty: { fontSize: 12, color: '#64748b' },
  logoutBtn: { marginTop: 24, borderRadius: 12, borderWidth: 1, borderColor: '#fecdd3', backgroundColor: '#fff1f2', paddingVertical: 13, alignItems: 'center' },
  logoutText: { color: '#be123c', fontWeight: '700', fontSize: 14 },
});
