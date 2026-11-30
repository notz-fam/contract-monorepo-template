import type { Schemas } from '@app/spec';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app';
import { Store } from '../src/store';

const alice = { Authorization: 'Bearer dev-alice' };
const bob = { Authorization: 'Bearer dev-bob' };

let store: Store;
let api: ReturnType<typeof request>;
beforeEach(() => {
  store = new Store();
  api = request(createApp(store));
});

async function post(body: string): Promise<Schemas['Post']> {
  const res = await api.post('/api/posts').set(alice).send({ body });
  expect(res.status).toBe(201);
  return res.body;
}

const bodies = (list: Schemas['PostList']) => list.posts.map((p) => p.body);

describe('posts', () => {
  it('health が 200 を返す', async () => {
    expect((await api.get('/health')).body).toEqual({ status: 'ok' });
  });

  it('新しい順に、契約の既定値でページングして返す', async () => {
    await post('1つ目');
    await post('2つ目');
    const res = await api.get('/api/posts');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ total: 2, limit: 20, offset: 0 });
    expect(bodies(res.body)).toEqual(['2つ目', '1つ目']);
    expect(bodies((await api.get('/api/posts?limit=1&offset=1')).body)).toEqual(['1つ目']);
  });

  it('投稿者はトークンから決まり、クライアントからは指定できない', async () => {
    expect((await post('hello')).author.displayName).toBe('Alice');
    const res = await api.post('/api/posts').set(alice).send({ body: 'x', authorId: 'bob' });
    expect(res.status).toBe(400);
  });

  it.each([{}, { body: '' }, { body: '   ' }, { body: 'a'.repeat(301) }])('不正な本文 %# は 400', async (body) => {
    const res = await api.post('/api/posts').set(alice).send(body);
    expect([res.status, res.body.code]).toEqual([400, 'VALIDATION_ERROR']);
  });

  it('壊れた JSON は 400', async () => {
    const res = await api.post('/api/posts').set(alice).set('Content-Type', 'application/json').send('{');
    expect([res.status, res.body.code]).toEqual([400, 'VALIDATION_ERROR']);
  });

  it.each(['limit=0', 'limit=51', 'offset=-1'])('範囲外の %s は 400', async (query) => {
    expect((await api.get(`/api/posts?${query}`)).status).toBe(400);
  });

  it.each([undefined, 'Bearer unknown', 'Bearer constructor'])('認証 %s では投稿できない', async (header) => {
    const req = api.post('/api/posts').send({ body: 'x' });
    if (header) req.set('Authorization', header);
    const res = await req;
    expect([res.status, res.body.code]).toEqual([401, 'UNAUTHORIZED']);
  });

  it('他人の投稿は削除できず、自分の投稿は削除できる', async () => {
    const { id } = await post('x');
    const forbidden = await api.delete(`/api/posts/${id}`).set(bob);
    expect([forbidden.status, forbidden.body.code]).toEqual([403, 'FORBIDDEN']);
    expect((await api.delete(`/api/posts/${id}`).set(alice)).status).toBe(204);
    expect((await api.get(`/api/posts/${id}`)).status).toBe(404);
  });

  it('いいねは冪等で、likedByMe は閲覧者ごとに変わる', async () => {
    const { id } = await post('x');
    await api.put(`/api/posts/${id}/like`).set(bob);
    const again = await api.put(`/api/posts/${id}/like`).set(bob);
    expect(again.body).toEqual({ liked: true, likeCount: 1 });
    expect((await api.get(`/api/posts/${id}`).set(bob)).body.likedByMe).toBe(true);
    expect((await api.get(`/api/posts/${id}`)).body.likedByMe).toBe(false);
    const removed = await api.delete(`/api/posts/${id}/like`).set(bob);
    expect(removed.body).toEqual({ liked: false, likeCount: 0 });
  });
});

describe('契約', () => {
  it('契約にないパスは 404', async () => {
    const res = await api.get('/api/unknown');
    expect([res.status, res.body.code]).toEqual([404, 'NOT_FOUND']);
  });

  it('契約とずれたレスポンスは 500 になる', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(store, 'list').mockReturnValue({ items: [] } as never);
    const res = await api.get('/api/posts');
    expect([res.status, res.body.code]).toEqual([500, 'INTERNAL_ERROR']);
    log.mockRestore();
  });
});
