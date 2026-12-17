import express, { type ErrorRequestHandler, type RequestHandler, type Response } from "express";
import { z } from "zod";
import type { Verify } from "../auth/identity.js";
import type { AccountAuth } from "../auth/accounts.js";
import type { ReadSession } from "../db/sessions.js";
import type { MirasRepository } from "../db/repository.js";
import { ApiError, badRequest } from "../modules/errors.js";
import { failure, requireIdentity } from "../middleware/guards.js";
import { getSession } from "../modules/controller.js";

type User = { id: string };
const envelope = (res: Response, data: unknown, meta: unknown = null, status = 200) =>
  res.status(status).json({ success: true, data, error: null, meta });
const wrap = (fn: (req: express.Request, user: User) => Promise<unknown>, status = 200): RequestHandler => async (req, res, next) => {
  try {
    const result = await fn(req, res.locals.user as User);
    if (result && typeof result === "object" && "__meta" in result) {
      const wrapped = result as { __meta: unknown; data: unknown };
      envelope(res, wrapped.data, wrapped.__meta, status);
    } else envelope(res, result, null, status);
  } catch (error) { next(error); }
};
const noQuery = (req: express.Request) => { if (Object.keys(req.query).length) badRequest(); };
const noBody = (req: express.Request) => { if (req.body !== undefined) badRequest(); };
const paramsSchema = z.object({ simulationSlug: z.string().regex(/^[a-z0-9][a-z0-9_-]{1,79}$/) }).strict();
const sessionParams = z.object({ sessionId: z.string().regex(/^[a-f\d]{24}$/i) }).strict();
const reviewInteractionParams = z.object({ sessionId: z.string().regex(/^[a-f\d]{24}$/i), interactionId: z.string().regex(/^[a-f\d]{24}$/i) }).strict();
const decisionVersionBody = z.object({
  decisionType: z.string().trim().min(1),
  payload: z.record(z.string(), z.unknown()),
  justification: z.object({ criteriaAr: z.string().trim().max(2000), evidenceUsed: z.array(z.string().min(1)), tradeoffsAr: z.string().trim().max(2000) }).strict(),
  changeReason: z.enum(["initial", "event_adaptation", "review_revision"]),
}).strict();

export function app(origin: string, verify: Verify, repositoryOrRead: MirasRepository | ReadSession, accountAuth?: AccountAuth) {
  const api = express();
  api.disable("x-powered-by");
  api.disable("etag");
  api.use((req, res, next) => {
    res.set("Cache-Control", "no-store").vary("Origin");
    if (req.headers.origin && req.headers.origin !== origin) return failure(res, 403, "ORIGIN_DENIED");
    res.set({ "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "Authorization, Content-Type", "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS" });
    if (req.method === "OPTIONS") { res.sendStatus(204); return; }
    next();
  });
  api.use(express.json({ limit: "100kb", strict: true }));
  if (accountAuth) {
    api.post("/api/auth/register", async (req, res, next) => {
      try {
        const body = z.object({ name: z.string().trim().min(2).max(80), email: z.string().trim().email().max(254), password: z.string().min(8).max(128) }).strict().safeParse(req.body);
        noQuery(req); if (!body.success) badRequest();
        envelope(res, await accountAuth.register(body.data), null, 201);
      } catch (error) { next(error); }
    });
    api.post("/api/auth/login", async (req, res, next) => {
      try {
        const body = z.object({ email: z.string().trim().email().max(254), password: z.string().min(1).max(128) }).strict().safeParse(req.body);
        noQuery(req); if (!body.success) badRequest();
        envelope(res, await accountAuth.login(body.data));
      } catch (error) { next(error); }
    });
    api.get("/api/auth/me", requireIdentity(verify), async (_req, res, next) => {
      try {
        const user = await accountAuth.profile((res.locals.user as User).id);
        if (!user) return failure(res, 401, "AUTH_REQUIRED");
        envelope(res, { user });
      } catch (error) { next(error); }
    });
    api.post("/api/auth/logout", requireIdentity(verify), async (req, res, next) => {
      try {
        const token = /^Bearer ([^\s]+)$/i.exec(req.get("authorization") ?? "")?.[1];
        if (token) await accountAuth.logout(token);
        envelope(res, { loggedOut: true });
      } catch (error) { next(error); }
    });
  }
  const guard = requireIdentity(verify);
  const legacyRead = typeof repositoryOrRead === "function" ? repositoryOrRead : undefined;
  if (legacyRead) {
    api.use("/api/sessions", guard);
    api.post("/api/simulations/:simulationSlug/sessions", guard);
    api.get("/api/sessions/:sessionId", getSession(legacyRead));
  } else {
    const repository = repositoryOrRead as MirasRepository;
    api.get("/api/simulations", wrap(async (req) => {
      const query = z.object({ page: z.coerce.number().int().positive().max(1000000).default(1), limit: z.coerce.number().int().positive().max(50).default(20), skill: z.string().trim().min(1).max(80).optional() }).strict().safeParse(req.query);
      if (!query.success) badRequest();
      const result = await repository.listPublished(query.data);
      return { data: result.data, __meta: result.meta };
    }));
    api.get("/api/simulations/:simulationSlug", wrap(async (req) => {
      const parsed = paramsSchema.safeParse(req.params); noQuery(req); noBody(req); if (!parsed.success) badRequest();
      return repository.getPublished(parsed.data.simulationSlug);
    }));
    api.post("/api/simulations/:simulationSlug/sessions", guard, wrap(async (req, user) => {
      const parsed = paramsSchema.safeParse(req.params);
      noQuery(req);
      if (!parsed.success || (req.body !== undefined && (!req.body || typeof req.body !== "object" || Array.isArray(req.body) || Object.keys(req.body).length))) badRequest();
      return { session: await repository.createSession(parsed.data.simulationSlug, user) };
    }, 201));
    api.use("/api/sessions", guard);
    api.get("/api/sessions/:sessionId", wrap(async (req, user) => {
      const parsed = sessionParams.safeParse(req.params); noQuery(req); noBody(req); if (!parsed.success) badRequest();
      return repository.readSession(parsed.data.sessionId, user);
    }));
    api.patch("/api/sessions/:sessionId/step", wrap(async (req, user) => {
      const p = sessionParams.safeParse(req.params); const b = z.object({ targetStep: z.enum(["discover", "decide", "review", "result"]) }).strict().safeParse(req.body);
      if (!p.success || !b.success) badRequest(); return repository.transition(p.data.sessionId, user, b.data.targetStep);
    }));
    api.get("/api/sessions/:sessionId/discovery", wrap(async (req, user) => {
      const p = sessionParams.safeParse(req.params); noQuery(req); noBody(req); if (!p.success) badRequest();
      return repository.getDiscovery(p.data.sessionId, user);
    }));
    api.get("/api/sessions/:sessionId/facts", wrap(async (req, user) => {
      const p = sessionParams.safeParse(req.params); const q = z.object({ characterKey: z.string().regex(/^[a-z0-9][a-z0-9_-]{1,79}$/).optional() }).strict().safeParse(req.query);
      noBody(req); if (!p.success || !q.success) badRequest(); return repository.getFacts(p.data.sessionId, user, q.data.characterKey);
    }));
    api.post("/api/sessions/:sessionId/characters/:characterKey/messages", wrap(async (req, user) => {
      const p = z.object({ sessionId: z.string().regex(/^[a-f\d]{24}$/i), characterKey: z.string().regex(/^[a-z0-9][a-z0-9_-]{1,79}$/) }).strict().safeParse(req.params);
      const b = z.object({ messageAr: z.string().trim().min(3).max(1000), templateId: z.string().regex(/^[a-z0-9][a-z0-9_-]{1,79}$/).optional(), language: z.enum(["en", "ar"]).default("en") }).strict().safeParse(req.body);
      noQuery(req); if (!p.success || !b.success) badRequest(); return repository.sendMessage(p.data.sessionId, p.data.characterKey, user, b.data);
    }));
    api.get("/api/sessions/:sessionId/decision/current", wrap(async (req, user) => {
      const p = sessionParams.safeParse(req.params); noQuery(req); noBody(req); if (!p.success) badRequest(); return repository.getCurrentDecision(p.data.sessionId, user);
    }));
    api.post("/api/sessions/:sessionId/decision/validate", wrap(async (req, user) => {
      const p = sessionParams.safeParse(req.params); noQuery(req); if (!p.success) badRequest(); return repository.validateDecision(p.data.sessionId, user, req.body);
    }));
    api.post("/api/sessions/:sessionId/decision/versions", wrap(async (req, user) => {
      const p = sessionParams.safeParse(req.params); const b = decisionVersionBody.safeParse(req.body);
      noQuery(req); if (!p.success || !b.success) badRequest();
      return repository.saveDecisionVersion(p.data.sessionId, user, b.data);
    }, 201));
    api.get("/api/sessions/:sessionId/decision/versions", wrap(async (req, user) => {
      const p = sessionParams.safeParse(req.params); noQuery(req); noBody(req); if (!p.success) badRequest();
      return repository.listDecisionVersions(p.data.sessionId, user);
    }));
    api.get("/api/sessions/:sessionId/review/current", wrap(async (req, user) => {
      const p = sessionParams.safeParse(req.params); noQuery(req); noBody(req); if (!p.success) badRequest();
      return repository.getReview(p.data.sessionId, user);
    }));
    api.post("/api/sessions/:sessionId/review/:interactionId/constraint", wrap(async (req, user) => {
      const p = reviewInteractionParams.safeParse(req.params); noQuery(req); noBody(req); if (!p.success) badRequest();
      return repository.acceptReviewConstraint(p.data.sessionId, p.data.interactionId, user);
    }));
    api.post("/api/sessions/:sessionId/review/:interactionId/proposal", wrap(async (req, user) => {
      const p = reviewInteractionParams.safeParse(req.params); noQuery(req); noBody(req); if (!p.success) badRequest();
      return repository.prepareReviewProposal(p.data.sessionId, p.data.interactionId, user);
    }));
    api.post("/api/sessions/:sessionId/review/:interactionId/apply", wrap(async (req, user) => {
      const p = reviewInteractionParams.safeParse(req.params); noQuery(req); noBody(req); if (!p.success) badRequest();
      return repository.applyReviewProposal(p.data.sessionId, p.data.interactionId, user);
    }));
    api.get("/api/sessions/:sessionId/result", wrap(async (req, user) => {
      const p = sessionParams.safeParse(req.params); noQuery(req); noBody(req); if (!p.success) badRequest();
      return repository.getStructuredResult(p.data.sessionId, user);
    }));
    api.post("/api/sessions/:sessionId/approve", wrap(async (req, user) => {
      const p = sessionParams.safeParse(req.params);
      const b = z.object({ finalJustificationAr: z.string().trim().min(3).max(2000) }).strict().safeParse(req.body);
      noQuery(req); if (!p.success || !b.success) badRequest();
      return repository.approveStructuredDecision(p.data.sessionId, user, b.data.finalJustificationAr);
    }));
    api.post("/api/sessions/:sessionId/execute", wrap(async (req, user) => {
      const p = sessionParams.safeParse(req.params); noQuery(req);
      if (!p.success || !req.body || typeof req.body !== "object" || Array.isArray(req.body) || Object.keys(req.body).length) badRequest();
      return repository.executeStructuredDecision(p.data.sessionId, user);
    }));
    api.get("/api/sessions/:sessionId/report", wrap(async (req, user) => {
      const p = sessionParams.safeParse(req.params); noQuery(req); noBody(req); if (!p.success) badRequest();
      return repository.getStructuredReport(p.data.sessionId, user);
    }));
  }
  api.use((_req, res) => failure(res, 404, "NOT_FOUND"));
  const errors: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof ApiError) return failure(res, err.status, err.code);
    if (err instanceof SyntaxError || err instanceof URIError) return failure(res, 400, "VALIDATION_ERROR");
    failure(res, 500, "INTERNAL_ERROR");
  };
  api.use(errors);
  return api;
}
