# contract-monorepo-template

1人の開発者と複数の AI エージェントで、OpenAPI の契約を境界にして frontend と backend を並行開発するためのモノレポのひな形です。
個人開発者や、1人で end-to-end を担当する FDE を想定しています。

アプリのコードは入っていません。リポジトリの構成と、Claude Code の Skill、開発の流れの中で作るファイル（Brief、Handoff、結合チェックリスト）を見るためのものです。

## 構成

```
.claude/
├── settings.json        # API 仕様の編集前に、人へ許可を求める設定
└── skills/              # 工程ごとの Skill
apps/
├── backend/             # バックエンドを置く場所（AGENTS.md のみ）
└── frontend/            # フロントエンドを置く場所（AGENTS.md のみ）
packages/
└── spec/
    ├── openapi.yaml     # API 仕様（契約の一次ソース）
    ├── generated/       # openapi.yaml から生成した型
    └── AGENTS.md        # 命名・認証・エラーなどの設計前提
docs/
├── FEATURE_WORKFLOW.md  # 開発の流れ
├── features/            # 機能ごとの Brief と結合チェックリスト
├── handoffs/            # backend への実装依頼
└── templates/           # Brief、Handoff、チェックリストのひな形
AGENTS.md                # エージェント向けの共通ルール
```

`.agents/skills/` は `.claude/skills/` と同じ内容です。

## 開発の流れ

| 順 | 実行 | セッション | できるもの |
|---|---|---|---|
| 1 | `/feature-kickoff <機能概要>` | メイン | Brief |
| 2 | `/api-contract <slug>` | メイン | 契約と生成型 |
| 3 | `/backend-handoff <slug>` | メイン | Handoff |
| 4 | `/handoff-start <Handoff のパス>` | backend 担当 | backend 実装 |
| 4 | Brief を渡して実装を依頼（並行） | frontend 担当 | frontend 実装 |
| 5 | `/local-integration <slug>` | メイン | 結合チェックリスト |
| 6 | `/preflight` → `/ship` | メイン | PR |

Claude Code はリポジトリのルートで起動します。詳しくは [docs/FEATURE_WORKFLOW.md](docs/FEATURE_WORKFLOW.md) を参照してください。

## 記入例

架空の機能「投稿へのいいね」を最後まで進めた後の状態を置いています。各工程で何が書かれるかを確認できます。

| ファイル | 作る工程 |
|---|---|
| [docs/features/post-like/BRIEF.md](docs/features/post-like/BRIEF.md) | `/feature-kickoff`、`/api-contract` |
| [docs/handoffs/2026-12-01-post-like.md](docs/handoffs/2026-12-01-post-like.md) | `/backend-handoff`、`/handoff-start` |
| [docs/features/post-like/INTEGRATION.md](docs/features/post-like/INTEGRATION.md) | `/local-integration` |

`packages/spec/openapi.yaml` は、この機能を反映した後の最小例です。

## 型の生成

Node.js 22.13 以上が必要です。

```bash
npm install
npm run spec:generate   # openapi.yaml から generated/ の型を作る
npm run spec:check      # openapi.yaml と生成済みの型がずれていないかを検査（CI と同じ）
```

## 自分のプロジェクトで使うとき

1. `packages/spec/openapi.yaml` と `packages/spec/AGENTS.md` を自分の API に置き換え、`npm run spec:generate` を実行する
2. `apps/backend` と `apps/frontend` にアプリを置き、それぞれの `package.json` の依存に `"@app/spec": "*"` を入れる
3. 型は `import type { Schemas } from '@app/spec'` で使う
4. ルートの `package.json` に、全アプリの型チェックとテストをまとめて実行するスクリプトを足し、CI でも実行する
5. `docs/features/post-like/` と `docs/handoffs/` の記入例を消す

編集前の許可設定は Claude Code の編集ツールに対するもので、シェル経由の書き換えまでは防げません。最後は差分のレビューと CI で守ります。

## リポジトリを分けたくなったら

チーム・権限・リリース周期が実際に分かれたときが目安です。`packages/spec` を版数付きの npm パッケージとして publish し、各リポジトリから参照します。
そのときは **spec の変更 → publish → 各リポジトリの更新 → 実装** の順序を守り、Handoff に spec の版数を書きます。
