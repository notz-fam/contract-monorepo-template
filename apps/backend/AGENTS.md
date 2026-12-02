# backend

バックエンドのコードを置く場所。このひな形にはコードを入れていない。

- 着手は `/handoff-start <Handoff のパス>`。編集してよいのは `apps/backend/` と、担当 Handoff の記入欄だけ。
- `package.json` の依存に `"@app/spec": "*"` を入れ、型は `import type { Schemas } from '@app/spec'` から使う。レスポンスの型を手書きしない。
- 操作者の ID はトークンから決める。リクエストボディの ID を信用しない。
- 変更したエンドポイントには、正常系と、該当する 400 / 401 / 403 / 404 のテストを書く。
- 可能なら、リクエストとレスポンスを実行時に `openapi.yaml` と照合する仕組み（Express なら `express-openapi-validator` など）を入れる。型チェックでは認証要否のずれを見つけられない。
