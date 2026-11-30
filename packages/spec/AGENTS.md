# spec — 設計前提

`openapi.yaml` が契約の一次ソース。ここには YAML だけでは伝わらない前提を書く。

## 変更の順序

1. `openapi.yaml` を変更し、差分を人が承認する
2. `npm run spec:generate` で型を再生成する（`generated/schema.d.ts` もコミットする）
3. 実装を変更する

## 規約

| 対象 | 規約 |
|---|---|
| パス | kebab-case、複数形の名詞。動詞を使わず HTTP メソッドで表す |
| JSON・クエリ | camelCase |
| スキーマ名 | PascalCase |
| operationId | `<動詞><リソース>`（例: `listPosts`） |
| ID | UUID（文字列） |
| 日時 | ISO 8601、UTC |
| 一覧 | `{ <items>, total, limit, offset }` |
| エラー | `{ code, message }`。`code` は `ErrorCode` から選ぶ。増やすときは enum と下の表を更新する |
| 状態の切り替え | `PUT` / `DELETE` で冪等にする（例: いいね） |
| オブジェクト | `additionalProperties: false` を付け、`required` を明示する |

## 認証

- `Authorization: Bearer <token>`。要否は各 operation の `security` に書く（書かなければ不要）。
- **操作者の ID をリクエストで受け取らない。** 投稿者・所有者は必ずトークンから決める（なりすまし防止）。
- 未認証は 401、他人のリソースの操作は 403。

## エラーコード

| code | 使う場面 |
|---|---|
| `VALIDATION_ERROR` | リクエストが契約に合わない |
| `UNAUTHORIZED` | 認証が必要 |
| `FORBIDDEN` | 権限がない |
| `NOT_FOUND` | リソースまたはパスがない |
| `NOT_IMPLEMENTED` | 契約にあるが未実装（並行開発中だけ現れる） |
| `INTERNAL_ERROR` | サーバー内部エラー |

## 破壊的変更

フィールドの削除・改名・型変更、リクエスト項目の必須化、レスポンスの enum 値の追加は破壊的変更として扱う。
配布済みのモバイルアプリは古い契約のまま動き続けるため、モノレポで同時に直せても安全とは限らない。
