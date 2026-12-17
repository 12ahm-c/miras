import type { RequestHandler } from "express";
import type { ReadSession } from "../db/sessions.js";
import { failure } from "../middleware/guards.js";
import { readOwnedSession } from "./sessions.js";
export function getSession(read: ReadSession): RequestHandler {
  return async (req, res) => {
    const id = req.params.sessionId;
    if (
      typeof id !== "string" ||
      !/^[a-f\d]{24}$/i.test(id) ||
      Object.keys(req.query).length ||
      req.headers["transfer-encoding"] ||
      Number(req.headers["content-length"] ?? 0) !== 0
    )
      return failure(res, 400, "VALIDATION_ERROR");
    const result = await readOwnedSession(read, id, res.locals.user.id);
    if (typeof result === "string")
      return failure(res, result === "SESSION_NOT_FOUND" ? 404 : 403, result);
    res.json({ success: true, data: result, error: null, meta: null });
  };
}
