---
name: ship
description: 変更を commit・push し、PR を作る。
disable-model-invocation: true
---

# Ship

1. `git status` と差分を確認する。この会話で `/preflight` に合格していない、または合格後に変更があれば、先に `/preflight` を案内して止まる。
2. `main` にいる、または現在のブランチがマージ済みなら、`feature/<slug>` か `fix/<slug>` を作る。
3. 関係するファイルだけを名前で指定してステージする。`git add -A` は使わない。
4. Conventional Commits で commit する。契約変更と実装は同じ PR に入れ、破壊的変更には `!` を付ける。
5. push し、`gh pr create --base main` で PR を作る。本文には次を書く。
   - 概要と Brief へのリンク
   - 契約の変更点と破壊的変更の有無
   - 検証したこと、検証していないこと
6. PR の URL を伝える。

## 禁止

- force push、フックの回避、PR のマージ。
