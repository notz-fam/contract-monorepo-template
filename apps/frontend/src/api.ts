import type { paths } from '@app/spec';
import createClient from 'openapi-fetch';

/** パス・パラメータ・レスポンスの型はすべて契約から決まる */
export const api = createClient<paths>({
  baseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:3000',
  headers: { Authorization: `Bearer ${process.env.EXPO_PUBLIC_DEV_TOKEN ?? 'dev-alice'}` },
});
