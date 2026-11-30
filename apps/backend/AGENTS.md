# backend（Express）

- 着手は `/handoff-start <Handoff のパス>`。編集してよいのは `apps/backend/` と、担当 Handoff の記入欄だけ。
- `src/app.ts` の検証ミドルウェアが、リクエスト・レスポンス・認証要否を `openapi.yaml` と突き合わせる。
  同じ入力検証をハンドラに書かない。**テストを通すために検証を無効化しない。**
- ハンドラの型引数には `Schemas[...]` を使う。業務エラーは `ApiError` を throw する。
- 操作者は `requireUserId(req)` で得る。リクエストボディの ID を信用しない。
- 変更したエンドポイントには、正常系・400・401・403・404 のうち該当するテストを書く。
- 認証（`src/auth.ts`）と保存先（`src/store.ts`）はサンプル。実プロジェクトでは差し替える。
