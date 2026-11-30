import { randomUUID } from 'node:crypto';
import type { Schemas } from '@app/spec';
import { ApiError } from './errors';

type PostRecord = { id: string; authorId: string; body: string; createdAt: string; likes: Set<string> };

/** サンプル用のインメモリ実装（再起動で消える）。DB に差し替えるときはこのクラスを置き換える。 */
export class Store {
  private users = new Map<string, Schemas['User']>(
    [
      { id: '00000000-0000-4000-8000-000000000001', displayName: 'Alice' },
      { id: '00000000-0000-4000-8000-000000000002', displayName: 'Bob' },
    ].map((user) => [user.id, user]),
  );
  /** 新しい順 */
  private posts: PostRecord[] = [];

  list(limit: number, offset: number, viewerId?: string): Schemas['PostList'] {
    const page = this.posts.slice(offset, offset + limit);
    return { posts: page.map((post) => this.toResponse(post, viewerId)), total: this.posts.length, limit, offset };
  }

  get(postId: string, viewerId?: string): Schemas['Post'] {
    return this.toResponse(this.find(postId), viewerId);
  }

  create(authorId: string, body: string): Schemas['Post'] {
    const post = { id: randomUUID(), authorId, body, createdAt: new Date().toISOString(), likes: new Set<string>() };
    this.posts.unshift(post);
    return this.toResponse(post, authorId);
  }

  delete(postId: string, userId: string) {
    const post = this.find(postId);
    if (post.authorId !== userId) throw new ApiError(403, 'FORBIDDEN', '自分の投稿だけ削除できます');
    this.posts = this.posts.filter((other) => other !== post);
  }

  setLike(postId: string, userId: string, liked: boolean): Schemas['LikeState'] {
    const { likes } = this.find(postId);
    if (liked) likes.add(userId);
    else likes.delete(userId);
    return { liked, likeCount: likes.size };
  }

  private find(postId: string): PostRecord {
    const post = this.posts.find((candidate) => candidate.id === postId);
    if (!post) throw new ApiError(404, 'NOT_FOUND', '投稿が見つかりません');
    return post;
  }

  private toResponse(post: PostRecord, viewerId?: string): Schemas['Post'] {
    const author = this.users.get(post.authorId);
    if (!author) throw new Error(`投稿者が存在しない: ${post.authorId}`);
    return {
      id: post.id,
      author,
      body: post.body,
      likeCount: post.likes.size,
      likedByMe: viewerId !== undefined && post.likes.has(viewerId),
      createdAt: post.createdAt,
    };
  }
}
