import type { Request } from 'express';

/**
 * 開発用の固定トークン。実際の認証（OAuth + JWT など）に差し替えること。
 * 呼び出し側は「トークンから userId を得る」ことだけに依存している。
 */
const DEV_TOKENS: Record<string, string> = {
  'dev-alice': '00000000-0000-4000-8000-000000000001',
  'dev-bob': '00000000-0000-4000-8000-000000000002',
};

export function assertAuthConfigured() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('開発用トークンのまま本番起動はできません。src/auth.ts を差し替えてください。');
  }
}

export function userIdFrom(req: Request): string | undefined {
  const token = /^Bearer (.+)$/.exec(req.header('authorization') ?? '')?.[1];
  return token !== undefined && Object.hasOwn(DEV_TOKENS, token) ? DEV_TOKENS[token] : undefined;
}

/** 契約で認証必須のエンドポイントで使う。未認証は検証ミドルウェアが先に 401 にする。 */
export function requireUserId(req: Request): string {
  const userId = userIdFrom(req);
  if (!userId) throw new Error('契約で認証必須になっていないエンドポイントで requireUserId が呼ばれた');
  return userId;
}
