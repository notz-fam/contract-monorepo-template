---
name: backend-handoff
description: Brief と契約から、backend 担当エージェントへの Handoff を作る。
argument-hint: <slug>
disable-model-invocation: true
---

# Backend Handoff

対象: `docs/features/$ARGUMENTS/BRIEF.md`

ステータスが「契約確定」でなければ中断し、`/api-contract $ARGUMENTS` を案内する。

1. Brief、`packages/spec/openapi.yaml` の該当箇所、`packages/spec/AGENTS.md` を読む。
2. `docs/templates/BACKEND_HANDOFF.md` を元に `docs/handoffs/<YYYY-MM-DD>-$ARGUMENTS.md` を作る。
   - 会話を知らないエージェントが、このファイルと契約だけで着手できること。
   - 型を書き写さない。契約で表せない挙動・業務ルール・エラー条件だけを書く。
   - 受け入れ基準は、実際の値と期待結果を書いた curl にする。正常系と、該当する 400 / 401 / 403 / 404 を含める。
3. Brief のステータスを「実装中」にする。
4. 新しいセッションに貼る `/handoff-start <パス>` を提示する。

## 禁止

- `apps/` と `packages/spec/` を変更する。
- Brief にない業務ルールを推測で足す。
