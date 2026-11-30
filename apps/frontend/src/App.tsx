import type { Schemas } from '@app/spec';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { api } from './api';

type Post = Schemas['Post'];

export default function App() {
  return (
    <SafeAreaProvider>
      <Timeline />
    </SafeAreaProvider>
  );
}

function Timeline() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const run = useCallback(async (action: () => Promise<Schemas['Error'] | undefined>) => {
    setBusy(true);
    try {
      setError((await action())?.message);
    } catch {
      setError('通信に失敗しました');
    } finally {
      setBusy(false);
    }
  }, []);

  const load = useCallback(
    () =>
      run(async () => {
        const { data, error } = await api.GET('/api/posts');
        if (data) setPosts(data.posts);
        return error;
      }),
    [run],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const submit = () =>
    run(async () => {
      const { data, error } = await api.POST('/api/posts', { body: { body: draft } });
      if (data) {
        setPosts((current) => [data, ...current]);
        setDraft('');
      }
      return error;
    });

  const toggleLike = (post: Post) =>
    run(async () => {
      const options = { params: { path: { postId: post.id } } };
      const { data, error } = post.likedByMe
        ? await api.DELETE('/api/posts/{postId}/like', options)
        : await api.PUT('/api/posts/{postId}/like', options);
      if (data) {
        setPosts((current) =>
          current.map((p) => (p.id === post.id ? { ...p, likedByMe: data.liked, likeCount: data.likeCount } : p)),
        );
      }
      return error;
    });

  const canSubmit = !busy && draft.trim().length > 0;

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.composer}>
        <TextInput
          style={styles.input}
          value={draft}
          onChangeText={setDraft}
          placeholder="本文を入力"
          accessibilityLabel="投稿の本文"
          maxLength={300}
          multiline
        />
        <Pressable
          style={[styles.button, !canSubmit && styles.disabled]}
          onPress={submit}
          disabled={!canSubmit}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>投稿</Text>
        </Pressable>
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
      <FlatList
        data={posts}
        keyExtractor={(post) => post.id}
        refreshing={false}
        onRefresh={load}
        ListEmptyComponent={<Text style={styles.empty}>{busy ? '読み込み中' : 'まだ投稿がありません'}</Text>}
        renderItem={({ item }) => (
          <View style={styles.post}>
            <Text style={styles.author}>{item.author.displayName}</Text>
            <Text>{item.body}</Text>
            <Pressable
              onPress={() => toggleLike(item)}
              disabled={busy}
              accessibilityRole="button"
              accessibilityLabel={item.likedByMe ? 'いいねを取り消す' : 'いいねする'}
            >
              <Text style={styles.like}>
                {item.likedByMe ? '♥' : '♡'} {item.likeCount}
              </Text>
            </Pressable>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff', width: '100%', maxWidth: 640, alignSelf: 'center' },
  composer: { flexDirection: 'row', gap: 8, padding: 16, alignItems: 'flex-end' },
  input: { flex: 1, borderWidth: 1, borderColor: '#bbb', borderRadius: 8, padding: 12, minHeight: 44 },
  button: { backgroundColor: '#1f5f8b', borderRadius: 8, paddingHorizontal: 16, paddingVertical: 12 },
  disabled: { opacity: 0.4 },
  buttonText: { color: '#fff', fontWeight: '600' },
  error: { color: '#b00020', paddingHorizontal: 16, paddingBottom: 8 },
  empty: { color: '#666', padding: 16 },
  post: { padding: 16, gap: 8, borderTopWidth: 1, borderTopColor: '#eee' },
  author: { fontWeight: '600' },
  like: { color: '#9b2c4a', paddingVertical: 4 },
});
