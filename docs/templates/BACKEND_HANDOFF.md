# Backend Handoff: <機能名>

| 項目 | 値 |
|---|---|
| Brief | `docs/features/<slug>/BRIEF.md` |
| 作成日 | <YYYY-MM-DD> |
| 対象 operationId | `<operationId>` |
| 破壊的変更 | あり / なし |

型・パス・認証要否は `packages/spec/openapi.yaml` が一次ソース。ここには書き写さない。

## 概要

<backend から見て何を作るか。2〜4文>

## 挙動

### `<operationId>`
- 業務ルール: <契約で表せないこと>
- エラー条件: <どんなときに、どの code を返すか>

## データへの影響

<想定。最終判断は実装側>

## 対象外

- <やらないこと>

## 受け入れ基準

```bash
# 正常系: <期待するステータスと内容>
curl -i http://localhost:3000/<path> -H 'Authorization: Bearer dev-alice'
```

- [ ] 上の curl がすべて期待どおり
- [ ] 追加した挙動のテストがあり、`npm run test -w @app/backend` が通る

## 実装側フィードバック

<契約どおりに作れない点。なければ「なし」>
