import type { Schemas } from '@app/spec';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: Schemas['ErrorCode'],
    message: string,
  ) {
    super(message);
  }
}
