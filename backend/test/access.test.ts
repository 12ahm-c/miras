import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { MongoClient } from "mongodb";
import { parse } from "dotenv";
import { readFileSync } from "node:fs";
import { app } from "../src/routes/app.js";
import { settings, localUri } from "../src/config.js";
import { developmentSessions, fixtureId } from "../src/db/sessions.js";
import { testIdentity, owner } from "../src/auth/identity.js";

test("invalid settings identify the key only", () => {
  const env = parse(readFileSync("backend/.env.example"));
  assert.equal(settings(env).PORT, 3000);
  for (const key of Object.keys(env)) {
    assert.throws(() => settings({ ...env, [key]: "" }), {
      message: "Configuration invalide — " + key,
    });
  }
  assert.throws(() => settings({ ...env, MONGODB_URI: "private-value" }), {
    message: "Configuration invalide — MONGODB_URI",
  });
  assert.throws(
    () => settings({ ...env, NODE_ENV: "production" }),
    /MONGODB_URI, CLIENT_ORIGIN/,
  );
});

test("M1 integration with local MongoDB", async (t) => {
  const client = new MongoClient(localUri, { serverSelectionTimeoutMS: 3500 });
  t.after(() => client.close());
  const read = await developmentSessions(client.db("miras"));
  const origin = "http://localhost:5173";
  const server = app(origin, testIdentity, read).listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const addr = server.address();
  assert(addr && typeof addr === "object");
  const base = "http://127.0.0.1:" + addr.port + "/api/";
  const session = base + "sessions/" + fixtureId;
  const auth = { Authorization: "Bearer m1-test-a" };
  await t.test("owner and public DTO", async () => {
    const res = await fetch(session, { headers: auth });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.data.session.userId, owner);
    assert.equal(body.data.session._id, fixtureId);
    assert.equal(body.data.simulation.slug, "student-budget");
    assert(!("simulation" in body.data.session));
    assert.equal(res.headers.get("cache-control"), "no-store");
  });
  for (const [token, path, status, code] of [
    ["", "", 401, "AUTH_REQUIRED"],
    ["invalid", "", 401, "AUTH_REQUIRED"],
    ["m1-expired", "", 401, "AUTH_REQUIRED"],
    ["m1-test-b", "", 403, "FORBIDDEN_SESSION_ACCESS"],
    ["m1-test-a", "000000000000000000000000", 404, "SESSION_NOT_FOUND"],
    ["m1-test-a", "bad", 400, "VALIDATION_ERROR"],
    ["m1-test-a", fixtureId + "?userId=" + owner, 400, "VALIDATION_ERROR"],
  ] as const) {
    await t.test(code + " " + (token || "missing") + " " + path, async () => {
      const res = await fetch(path ? base + "sessions/" + path : session, {
        headers: token ? { Authorization: "Bearer " + token } : {},
      });
      assert.equal(res.status, status);
      const body = await res.json();
      assert.deepEqual(body, {
        success: false,
        data: null,
        error: { code, message: code, details: {} },
        meta: null,
      });
    });
  }
  await t.test("creation guard ignores supplied user", async () => {
    const res = await fetch(base + "simulations/student-budget/sessions", {
      method: "POST",
      body: JSON.stringify({ userId: owner }),
    });
    assert.equal(res.status, 401);
  });
  await t.test("preflight and denied origin", async () => {
    const ok = await fetch(session, {
      method: "OPTIONS",
      headers: { Origin: origin },
    });
    assert.equal(ok.status, 204);
    assert.equal(ok.headers.get("access-control-allow-origin"), origin);
    const denied = await fetch(session, {
      headers: { ...auth, Origin: "https://example.org" },
    });
    assert.equal(denied.status, 403);
    assert(!denied.headers.has("access-control-allow-origin"));
  });
});
