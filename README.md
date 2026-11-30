# contract-monorepo-template

1人の開発者と複数の AI エージェントで、OpenAPI の契約を境界にして frontend と backend を並行開発するためのモノレポのひな形です。
個人開発者や、1人で end-to-end を担当する FDE を想定しています。Claude Code の Skill を同梱しています。

サンプルは SNS の最小構成（タイムライン・投稿・いいね）です。本番用の認証・DB・デプロイ設定は含みません。

## 考え方

- **契約が一次ソース。** 型は `openapi.yaml` から生成し、frontend も backend も手書きしません。
- **エージェント同士は契約と Handoff でつなぐ。** 会話を共有しなくても着手できる状態にします。
- **リポジトリは分けず、規律だけ残す。** publish や版数合わせの代わりに、次の仕組みで境界を守ります。

| 守りたいこと | 仕組み |
|---|---|
| 契約を勝手に変えさせない | `.claude/settings.json` で `packages/spec` の編集前に確認を求める |
| 型の再生成漏れを防ぐ | `npm run spec:check` |
| 契約変更の影響を漏らさない | 1回の `npm run typecheck` で frontend と backend の両方を検査 |
| 実装と契約のずれを見つける | backend がリクエストとレスポンスを実行時に `openapi.yaml` と照合 |
| 検査漏れを防ぐ | CI で `npm run verify` |

編集前の確認は Claude Code の編集ツールに対するもので、シェル経由の書き換えまでは防げません。最後は差分のレビューと CI で守ります。

## 構成

```
packages/spec/    openapi.yaml と生成型、設計前提
apps/backend/     Express（インメモリ）
apps/frontend/    Expo / React Native
docs/             開発の流れ、ひな形、Brief、Handoff
.claude/skills/   工程ごとの Skill
```

## 始め方

Node.js 22.13 以上が必要です。

```bash
npm install
npm run verify
npm run dev:backend               # ターミナル 1
npm run web -w @app/frontend      # ターミナル 2 → http://localhost:8081
```

モバイルは `npm run dev:frontend` で起動します。API の向き先とユーザーは、`apps/frontend/.env.example` を `apps/frontend/.env` にコピーして変更します。実機では `localhost` を PC の IP アドレスに置き換えてください。

## Skill で機能を追加してみる

リポジトリのルートで Claude Code を起動し、たとえば「フォロー機能」を題材に試せます。

| 順 | 実行 | セッション | できるもの |
|---|---|---|---|
| 1 | `/feature-kickoff フォローした人の投稿だけを見られるようにしたい` | メイン | Brief |
| 2 | `/api-contract <slug>` | メイン | 契約と生成型 |
| 3 | `/backend-handoff <slug>` | メイン | Handoff |
| 4 | `/handoff-start <Handoff のパス>` | backend 担当 | backend 実装 |
| 4 | Brief を渡して実装を依頼（並行） | frontend 担当 | frontend 実装 |
| 5 | 結合チェックリストを消化 | メイン | `INTEGRATION.md` |
| 6 | `/preflight` → `/ship` | メイン | PR |

詳しくは [docs/FEATURE_WORKFLOW.md](docs/FEATURE_WORKFLOW.md) を参照してください。

## 自分のプロジェクトで使うとき

1. `packages/spec/openapi.yaml` と `packages/spec/AGENTS.md` を自分の題材に置き換える
2. `apps/backend/src/auth.ts` の開発用トークンを実際の認証に替える（`NODE_ENV=production` では起動を拒否します）
3. `apps/backend/src/store.ts` を DB に替える
4. アプリ名（`apps/frontend/app.json`）とパッケージ名を変える

## リポジトリを分けたくなったら

チーム・権限・リリース周期が実際に分かれたときが目安です。`packages/spec` を版数付きの npm パッケージとして publish し、各リポジトリから参照します。
そのときは **spec の変更 → publish → 各リポジトリの更新 → 実装** の順序を守り、Handoff に spec の版数を書きます。
