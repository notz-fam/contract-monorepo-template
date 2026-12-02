# frontend

フロントエンドのコードを置く場所。このひな形にはコードを入れていない。

- 編集してよいのは `apps/frontend/` と、担当機能の `docs/features/<slug>/` だけ。
- `package.json` の依存に `"@app/spec": "*"` を入れ、型は `import type { Schemas, paths } from '@app/spec'` から使う。レスポンスの型を手書きしない。
- backend の完成を待たない。未実装の API は `501 NOT_IMPLEMENTED` を返す前提で、エラー表示を先に作れる。
- エラーは `{ code, message }`。分岐には `code` を使い、`message` の文言に依存しない。
- 読み込み中・空・エラー・通信断の表示を用意する。
- アプリに埋め込まれる環境変数（Expo の `EXPO_PUBLIC_` など）に秘密情報を置かない。
