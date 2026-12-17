import type { RequestHandler, Response } from "express";
import type { Verify } from "../auth/identity.js";

export function failure(res: Response, status: number, code: string) {
  res
    .status(status)
    .json({
      success: false,
      data: null,
      error: { code, message: code, details: {} },
      meta: null,
    });
}
export function requireIdentity(verify: Verify): RequestHandler {
  return async (req, res, next) => {
    const match = /^Bearer ([^\s]+)$/i.exec(req.get("authorization") ?? "");
    try {
      const id = match && await verify(match[1]);
      if (!id) return failure(res, 401, "AUTH_REQUIRED");
      res.locals.user = { id };
      next();
    } catch (error) { next(error); }
  };
}
