import { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '../../src/lib/api';
import type { NoteCard } from '../../src/types';

export default function SavedScreen() {
  const router = useRouter();
  const [tab, setTab] = useState<'purchases' | 'bookmarks'>('purchases');
  const [purchases, setPurchases] = useState<NoteCard[]>([]);
  const [bookmarks, setBookmarks] = useState<NoteCard[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.profile();
      setPurchases(res.purchases);
      setBookmarks(res.bookmarks);
    } catch {
      // yoksay
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const list = tab === 'purchases' ? purchases : bookmarks;

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        <Pressable
          onPress={() => setTab('purchases')}
          style={[styles.tabBtn, tab === 'purchases' && styles.tabBtnActive]}
        >
          <Text style={[styles.tabText, tab === 'purchases' && styles.tabTextActive]}>
            İndirdiklerim ({purchases.length})
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setTab('bookmarks')}
          style={[styles.tabBtn, tab === 'bookmarks' && styles.tabBtnActive]}
        >
          <Text style={[styles.tabText, tab === 'bookmarks' && styles.tabTextActive]}>
            Kaydedilenler ({bookmarks.length})
          </Text>
        </Pressable>
      </View>

      <FlatList
        data={list}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 14, gap: 10 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load();
            }}
          />
        }
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => router.push(`/note/${item.id}`)}>
            <Text style={styles.course}>
              {item.courses?.code} · {item.courses?.name}
            </Text>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.meta}>
              {item.term ?? 'Güncel'} · {item.page_count ?? '?'} sayfa
            </Text>
          </Pressable>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {tab === 'purchases' ? 'Henüz indirdiğin not yok.' : 'Kaydedilen not yok.'}
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  tabs: { flexDirection: 'row', gap: 8, padding: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  tabBtn: { flex: 1, paddingVertical: 9, borderRadius: 10, backgroundColor: '#f1f5f9', alignItems: 'center' },
  tabBtnActive: { backgroundColor: '#0f172a' },
  tabText: { fontSize: 12, fontWeight: '700', color: '#475569' },
  tabTextActive: { color: '#fff' },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#e2e8f0' },
  course: { fontSize: 11, color: '#64748b', fontWeight: '600' },
  title: { fontSize: 15, fontWeight: '700', color: '#0f172a', marginTop: 3 },
  meta: { fontSize: 11, color: '#64748b', marginTop: 6 },
  empty: { textAlign: 'center', marginTop: 40, color: '#64748b', fontSize: 13 },
});
