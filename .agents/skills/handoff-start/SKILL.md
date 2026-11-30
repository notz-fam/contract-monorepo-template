---
name: handoff-start
description: Handoff を読み、契約に沿って backend を実装・自己検証する。
argument-hint: <Handoff のパス>
disable-model-invocation: true
---

# Handoff Start

Handoff: $ARGUMENTS

このセッションは backend 担当。編集してよいのは `apps/backend/` と、この Handoff だけ。

1. Handoff、`packages/spec/AGENTS.md`、`apps/backend/AGENTS.md`、契約の該当箇所を読む。
2. Handoff と契約が矛盾していないか確かめる。矛盾や不足があれば実装せず、手順 6 へ進む。
3. 変更するファイルを提示する。
4. 実装し、テストを追加する。
5. 自己検証する。
   - `npm run spec:check`、`npm run typecheck -w @app/backend`、`npm run test -w @app/backend`
   - `npm run dev:backend` で起動し、受け入れ基準の curl をすべて実行する
   - 実行して期待どおりだった項目だけにチェックを付ける
6. 契約どおりに作れない点は、Handoff の「実装側フィードバック」に、起きたこと・困る理由・提案を書いて報告する。
7. 受け入れ基準の結果を表で報告する。

## 禁止

- `packages/spec/` と `apps/frontend/` を変更する。
- 契約と違う形で実装する、検証ミドルウェアを無効化する。
- Handoff にない変更をする。
