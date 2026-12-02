---
name: api-contract
description: Brief の API 要件を openapi.yaml に反映し、人の承認を得て型を再生成する。
argument-hint: <slug>
disable-model-invocation: true
---

# API Contract

対象: `docs/features/$ARGUMENTS/BRIEF.md`

承認済みの Brief がなければ中断し、`/feature-kickoff` を案内する。

1. `packages/spec/AGENTS.md` の規約を読む。
2. `packages/spec/openapi.yaml` を変更する。既存スキーマは `$ref` で再利用する。エラーコードを足すときは AGENTS.md の表も更新する。
3. 次を提示し、**承認を待つ**。
   - `git diff -- packages/spec` の要点
   - 破壊的変更の有無と、その理由
   - Brief から読み取れず、自分で決めた点
4. 承認されたら `npm run spec:generate` を実行する。`apps/` にアプリがあれば、それぞれの型チェックで影響箇所を一覧にする。既存実装の型エラーは、ここでは直さず Brief の「契約変更の影響」に書く。
5. Brief のステータスを「契約確定」にし、`/backend-handoff $ARGUMENTS` と frontend の着手を案内する。

## 禁止

- 承認前に型を再生成する。
- `apps/` を変更する。
