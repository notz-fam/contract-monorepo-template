# frontend（Expo / React Native）

- 編集してよいのは `apps/frontend/` と、担当機能の `docs/features/<slug>/` だけ。
- API は `src/api.ts` の `api` から呼ぶ。`fetch` を直接使わず、レスポンスの型を手書きしない。
- backend の完成を待たない。未実装の API は `501 NOT_IMPLEMENTED` を返すので、エラー表示の確認に使える。
- エラーは `{ code, message }`。分岐には `code` を使い、`message` の文言に依存しない。
- 読み込み中・空・エラー・通信断の表示を用意する。
- `EXPO_PUBLIC_` の値はアプリに埋め込まれる。秘密情報を置かない。
