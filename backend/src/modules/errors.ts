export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code);
  }
}

export function badRequest(): never {
  throw new ApiError(400, "VALIDATION_ERROR");
}

export function notFound(code = "SESSION_NOT_FOUND"): never {
  throw new ApiError(404, code);
}

export function conflict(code = "INVALID_STATE_TRANSITION"): never {
  throw new ApiError(409, code);
}
