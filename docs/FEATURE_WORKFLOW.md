# 機能開発の流れ

```
Phase 0  キックオフ   /feature-kickoff   → docs/features/<slug>/BRIEF.md
Phase 1  API 契約     /api-contract      → packages/spec/openapi.yaml + 生成型
Phase 2  並行開発     frontend: 生成型に対して実装
                      backend : /backend-handoff → /handoff-start
Phase 3  結合         /local-integration → docs/features/<slug>/INTEGRATION.md
Phase 4  出荷         /preflight → /ship
```

| Phase | セッション | 次へ進む条件 |
|---|---|---|
| 0 | メイン | 人が Brief を承認した |
| 1 | メイン | 人が契約の差分を承認し、型を再生成した |
| 2 | frontend 担当と backend 担当（別セッション） | それぞれのテストと型チェックが通る |
| 3 | メイン | チェックリストがすべて ✅、または理由付きの ⏭️ |
| 4 | メイン | `/preflight` が合格 |

Claude Code は常にリポジトリのルート（worktree ならそのルート）で起動する。`.claude/settings.json` の確認設定を効かせるため。

API を変えない機能は、Phase 1 と backend 側の作業を省く。判断は Brief に書く。

並行開発では、エージェントごとに `git worktree` を分けると互いの作業中の変更が混ざらない。
契約と Handoff をコミットしてから分けること（コミット前の変更は別の worktree に現れない）。

## エージェント間の受け渡し

エージェント同士は直接やり取りせず、次の2つだけでつなぐ。

- **契約**: パス・型・認証要否・エラーコード
- **Handoff**: OpenAPI では書けないこと（業務ルール・受け入れ基準）

契約どおりに作れないと分かったら、実装側は Handoff の「実装側フィードバック」に書いて止まる。
