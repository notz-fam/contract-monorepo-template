import { createRequire } from 'node:module';
import type { Schemas } from '@app/spec';
import cors from 'cors';
import express, { type ErrorRequestHandler, type Express } from 'express';
import * as OpenApiValidator from 'express-openapi-validator';
import { requireUserId, userIdFrom } from './auth';
import { ApiError } from './errors';
import { Store } from './store';

const specPath = createRequire(import.meta.url).resolve('@app/spec/openapi.yaml');

export function createApp(store = new Store()): Express {
  const app = express();
  app.use(cors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:8081' }));
  app.use(express.json());

  // リクエスト・レスポンス・認証要否を openapi.yaml と突き合わせる。
  // 実装が契約とずれたレスポンスは 500 になり、テストで落ちる。
  app.use(
    OpenApiValidator.middleware({
      apiSpec: specPath,
      validateRequests: true,
      validateResponses: true,
      validateSecurity: { handlers: { bearerAuth: (req) => userIdFrom(req) !== undefined } },
    }),
  );

  app.get<{}, Schemas['Health']>('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get<{}, Schemas['PostList']>('/api/posts', (req, res) => {
    // 既定値と型変換は検証ミドルウェアが契約に従って済ませている
    const { limit, offset } = req.query as unknown as { limit: number; offset: number };
    res.json(store.list(limit, offset, userIdFrom(req)));
  });

  app.post<{}, Schemas['Post'], Schemas['CreatePostRequest']>('/api/posts', (req, res) => {
    res.status(201).json(store.create(requireUserId(req), req.body.body));
  });

  app.get<{ postId: string }, Schemas['Post']>('/api/posts/:postId', (req, res) => {
    res.json(store.get(req.params.postId, userIdFrom(req)));
  });

  app.delete<{ postId: string }>('/api/posts/:postId', (req, res) => {
    store.delete(req.params.postId, requireUserId(req));
    res.status(204).end();
  });

  app.put<{ postId: string }, Schemas['LikeState']>('/api/posts/:postId/like', (req, res) => {
    res.json(store.setLike(req.params.postId, requireUserId(req), true));
  });

  app.delete<{ postId: string }, Schemas['LikeState']>('/api/posts/:postId/like', (req, res) => {
    res.json(store.setLike(req.params.postId, requireUserId(req), false));
  });

  // 契約にないパスは検証ミドルウェアが 404 にする。ここに来るのは「契約にあるが未実装」のもの。
  app.use(() => {
    throw new ApiError(501, 'NOT_IMPLEMENTED', '契約に定義されていますが未実装です');
  });

  app.use(errorHandler);
  return app;
}

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const status: number = typeof err.status === 'number' ? err.status : 500;
  if (status >= 500 && !(err instanceof ApiError)) {
    console.error(err);
    const body: Schemas['Error'] = { code: 'INTERNAL_ERROR', message: 'サーバー内部エラー' };
    res.status(500).json(body);
    return;
  }
  const body: Schemas['Error'] = { code: err instanceof ApiError ? err.code : codeFor(status), message: err.message };
  res.status(status).json(body);
};

function codeFor(status: number): Schemas['ErrorCode'] {
  if (status === 401) return 'UNAUTHORIZED';
  if (status === 403) return 'FORBIDDEN';
  if (status === 404 || status === 405) return 'NOT_FOUND';
  return 'VALIDATION_ERROR';
}
