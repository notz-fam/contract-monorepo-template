---
name: local-integration
description: backend と frontend をローカルでつないで動かし、結合チェックリストを作って消化する。
argument-hint: <slug>
disable-model-invocation: true
---

# Local Integration

対象: `docs/features/$ARGUMENTS/BRIEF.md`

ステータスが「実装中」でなければ中断する。backend 側の Handoff の受け入れ基準が未消化なら、`/handoff-start` の完了を待つよう案内する。

1. `docs/templates/INTEGRATION_CHECKLIST.md` を元に `docs/features/$ARGUMENTS/INTEGRATION.md` を作る。ハッピーパスは Brief の完了条件から、具体的な操作と期待結果に書き直す。
2. `npm run spec:check` と、両アプリの型チェック・テストを実行する。
3. backend をバックグラウンドで起動し、ヘルスチェックが通るまで待つ。
4. API で確かめられる項目（正常系、400 / 401 / 403 / 404）は実際に呼び出し、期待どおりだった項目だけにチェックを付ける。
5. 画面の操作が必要な項目は、frontend を起動して人に操作を依頼し、結果を聞いてからチェックを更新する。
6. 判定する。
   - すべて ✅、または理由付きの ⏭️ → Brief のステータスを「結合済み」にし、`/preflight` を案内する。
   - ❌ がある → INTEGRATION.md の「記録」に書く。frontend の問題なら修正を提案し、backend の問題なら Handoff に「結合フィードバック」を追記して backend 担当へ戻す。
7. チェックリストの結果を表で報告する。

## 禁止

- 確認していない項目にチェックを付ける。
- `apps/backend/` と `packages/spec/` を変更する。
- ❌ が残ったまま `/preflight` や `/ship` を案内する。
