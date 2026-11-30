# エージェント向けガイド（リポジトリ共通）

1人の開発者と複数の AI エージェントで、契約（OpenAPI）を境界にして frontend と backend を並行開発するモノレポ。
サンプルは SNS の最小構成（タイムライン・投稿・いいね）。

## 一次ソース

| 知りたいこと | 参照先 |
|---|---|
| エンドポイント、リクエスト・レスポンス、認証要否 | `packages/spec/openapi.yaml` |
| 命名・エラー・ID などの設計前提 | `packages/spec/AGENTS.md` |
| TypeScript の型 | `import type { paths, Schemas } from '@app/spec'` |
| 開発の流れ | `docs/FEATURE_WORKFLOW.md` |

このファイルや `docs/` に API 仕様を書き写さない。二重管理になり、必ず片方が古くなる。

## ルール

1. **契約を黙って変えない。** 実装中に契約の問題を見つけたら、実装を止めて人に報告する。変更は `/api-contract` を通す。
2. **契約にある型を手書きしない。** `Schemas['Post']` のように生成型を使う。`generated/` は手で編集しない。
3. **担当の外を直さない。** backend 担当は `apps/frontend` を、frontend 担当は `apps/backend` を編集しない。辻褄合わせが必要になったら、それは契約か Handoff の問題。
4. **スコープを広げない。** Brief や Handoff にないことは実装せず、提案として報告する。
5. `.env` をコミットしない。秘密情報をチャットやログに出さない。
6. commit / push / PR 作成は、人が `/ship` を実行したときだけ行う。

## コマンド

```bash
npm install
npm run spec:generate   # openapi.yaml から型を生成
npm run verify          # 生成漏れ検査 + 型チェック + テスト（CI と同じ）
npm run dev:backend     # http://localhost:3000
npm run dev:frontend    # Expo
```
