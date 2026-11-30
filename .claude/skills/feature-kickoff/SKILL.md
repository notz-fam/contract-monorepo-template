---
name: feature-kickoff
description: 新機能の起点。機能概要から Feature Brief を作り、契約変更の要否を判定する。ユーザーが新機能の開発を依頼したとき、または /feature-kickoff で使う。
argument-hint: <機能概要>
---

# Feature Kickoff

機能概要: $ARGUMENTS

実装の前に Brief を確定させる。

1. `packages/spec/AGENTS.md`、`packages/spec/openapi.yaml` の関連箇所、関連する既存コードを読む。
2. kebab-case の slug を決める。
3. Brief を書くのに足りない点を質問する。次は必ず確定させる。
   - やらないこと
   - 契約変更の要否
   - 観測できる完了条件
4. `docs/templates/FEATURE_BRIEF.md` を元に `docs/features/<slug>/BRIEF.md` を作る。決まっていない項目は推測で埋めず「未解決の質問」に書く。
5. Brief を提示して承認を待つ。承認されたらステータスを「承認済み」にし、次を案内する。
   - 契約変更あり: `/api-contract <slug>`
   - 契約変更なし: 該当する `apps/` の実装

## 禁止

- 承認前に実装を始める（読み取りは可）。
- Brief にリクエスト・レスポンスの型を書く。
