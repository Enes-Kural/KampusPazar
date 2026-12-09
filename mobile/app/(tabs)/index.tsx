import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '../../src/lib/api';
import { NOTE_TYPE_LABEL } from '../../src/lib/edu';
import { avgRating, type CampusUnit, type NoteCard } from '../../src/types';

export default function ExploreScreen() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [unitId, setUnitId] = useState<number | null>(null);
  const [sort, setSort] = useState<'new' | 'top' | 'rated' | 'cheap'>('new');
  const [units, setUnits] = useState<CampusUnit[]>([]);
  const [notes, setNotes] = useState<NoteCard[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    api.units().then((r) => setUnits(r.items)).catch(() => {});
  }, []);

  const fetchNotes = useCallback(
    async (cursor?: string | null) => {
      if (!cursor) setLoading(true);
      try {
        const res = await api.searchNotes({ q, unit: unitId, sort, cursor });
        setNotes((prev) => (cursor ? [...prev, ...res.items] : res.items));
        setNextCursor(res.next);
      } catch {
        // sessizce yoksay
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [q, unitId, sort],
  );

  useEffect(() => {
    const t = setTimeout(() => fetchNotes(null), 250);
    return () => clearTimeout(t);
  }, [fetchNotes]);

  return (
    <View style={styles.container}>
      <View style={styles.searchWrap}>
        <TextInput
          style={styles.searchInput}
          value={q}
          onChangeText={setQ}
          placeholder="Ders kodu (BPR101...), hoca veya konu ara"
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
          <Pressable
            onPress={() => setUnitId(null)}
            style={[styles.chip, unitId === null && styles.chipActive]}
          >
            <Text style={[styles.chipText, unitId === null && styles.chipTextActive]}>Tümü</Text>
          </Pressable>
          {units.map((u) => (
            <Pressable
              key={u.id}
              onPress={() => setUnitId(u.id === unitId ? null : u.id)}
              style={[styles.chip, unitId === u.id && styles.chipActive]}
            >
              <Text style={[styles.chipText, unitId === u.id && styles.chipTextActive]}>
                {u.name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sortRow}
        >
          {(
            [
              ['new', 'Yeni'],
              ['top', 'Popüler'],
              ['rated', 'Puanlı'],
              ['cheap', 'Ucuz'],
            ] as const
          ).map(([k, label]) => (
            <Pressable
              key={k}
              onPress={() => setSort(k)}
              style={[styles.sortPill, sort === k && styles.sortPillActive]}
            >
              <Text style={[styles.sortText, sort === k && styles.sortTextActive]}>{label}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {loading && notes.length === 0 ? (
        <ActivityIndicator style={{ marginTop: 40 }} color="#173b35" />
      ) : (
        <FlatList
          data={notes}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: 14, gap: 10 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                fetchNotes(null);
              }}
            />
          }
          onEndReached={() => {
            if (nextCursor && !loading) fetchNotes(nextCursor);
          }}
          onEndReachedThreshold={0.4}
          renderItem={({ item }) => (
            <Pressable style={styles.card} onPress={() => router.push(`/note/${item.id}`)}>
              <View style={styles.cardTop}>
                <View style={{ flex: 1 }}>
                  {item.units?.name && (
                    <Text style={styles.unitTag}>{item.units.name}</Text>
                  )}
                  <Text style={styles.courseText}>
                    {item.courses?.code} · {item.courses?.name}
                  </Text>
                  <Text style={styles.noteTitle}>{item.title}</Text>
                </View>
                <View style={styles.priceBadge}>
                  <Text style={styles.priceText}>
                    {item.price_credits === 0 ? 'Ücretsiz' : `${item.price_credits} kr`}
                  </Text>
                </View>
              </View>
              <View style={styles.cardFooter}>
                <Text style={styles.metaText}>
                  {NOTE_TYPE_LABEL[item.note_type ?? 'el_yazisi'] ?? 'Not'} · {item.term ?? 'Güncel'}
                </Text>
                <Text style={styles.metaText}>
                  ★ {avgRating(item) || '—'} · {item.download_count} indirme
                </Text>
              </View>
            </Pressable>
          )}
          ListEmptyComponent={
            <Text style={styles.empty}>Eşleşen ders notu bulunamadı.</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7faf8' },
  searchWrap: { backgroundColor: '#fff', padding: 14, borderBottomWidth: 1, borderBottomColor: '#e7eeea' },
  searchInput: { borderWidth: 1, borderColor: '#dce8e2', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, backgroundColor: '#fbfdfc' },
  chipRow: { marginTop: 10, flexDirection: 'row' },
  chip: { marginRight: 8, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99, borderWidth: 1, borderColor: '#e2e8f0', backgroundColor: '#fff' },
  chipActive: { backgroundColor: '#173b35', borderColor: '#173b35' },
  chipText: { fontSize: 12, color: '#334155', fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  sortRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  sortPill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, backgroundColor: '#f1f5f9' },
  sortPillActive: { backgroundColor: '#173b35' },
  sortText: { fontSize: 11, fontWeight: '600', color: '#475569' },
  sortTextActive: { color: '#fff' },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#e5eee9', shadowColor: '#142b24', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 2 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  unitTag: { fontSize: 11, fontWeight: '700', color: '#065f46', marginBottom: 3 },
  courseText: { fontSize: 12, color: '#64748b', fontWeight: '500' },
  noteTitle: { fontSize: 15, fontWeight: '700', color: '#0f172a', marginTop: 3 },
  priceBadge: { alignSelf: 'flex-start', backgroundColor: '#0f172a', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  priceText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  metaText: { fontSize: 11, color: '#64748b' },
  empty: { textAlign: 'center', marginTop: 40, color: '#64748b', fontSize: 13 },
});
