import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { MongoClient, ObjectId } from "mongodb";
import { app } from "../src/routes/app.js";
import type { GroqAdapter } from "../src/ai/groq.js";
import { ApiError } from "../src/modules/errors.js";
import { createRepository, ensureCollectionsAndIndexes, publishVersion } from "../src/db/repository.js";
import { testIdentity } from "../src/auth/identity.js";
import { validatePair, type ScenarioA, type ScenarioB, type SourceManifest } from "../src/scenarios/schema.js";

const owner = "65f2a1b3c4d5e6f7a8b9c901";
const other = "65f2a1b3c4d5e6f7a8b9c902";
const manifest: SourceManifest = { aPath: "A.md", bPath: "B.md", aSha256: "a".repeat(64), bSha256: "b".repeat(64), aSections: {}, bSections: {} };

function pair(version = 1, marker = "v1"): { a: ScenarioA; b: ScenarioB } {
  const a: ScenarioA = {
    metadata: { simulationNumber: 1, slug: "phase23-budget-test", version },
    simulation: { titleAr: `إدارة الميزانية ${marker}`, titleFr: "Budget test", descriptionAr: "Description publique de test", roleAr: "عضو اللجنة المالية", durationMinutes: { min: 10, max: 15 }, skills: ["priorisation"], decisionType: "budget_allocation", stepLabelAr: "وزع الميزانية" },
    contextAr: `سياق ${marker}`, briefingAr: "إعداد خطة ضمن القيود المنشورة.", objectiveAr: "توزيع الموارد وفق المعلومات المتاحة.", deadlineAr: "قبل نهاية الاجتماع.",
    resources: [{ key: "total_budget", labelAr: "الميزانية", value: 12000, unitAr: "وحدة" }], visibleConstraints: [{ key: "reserve", labelAr: "الحفاظ على الاحتياطي." }],
    itemsToExamine: [
      { key: "event", titleAr: "فعالية", requestedAmount: 5000 }, { key: "training", titleAr: "تدريب", requestedAmount: 3000 },
      { key: "volunteer", titleAr: "مبادرة", requestedAmount: 4000 }, { key: "onboarding", titleAr: "تهيئة", requestedAmount: 2500 },
    ],
    visibleInformation: [{ key: "assignment", descriptionAr: "معلومات المهمة المتاحة منذ البداية." }],
    discoverableInformation: [
      { factId: "fact_budget", sourceCharacterKey: "treasurer", descriptionAr: "قيد الميزانية." },
      { factId: "fact_training", sourceCharacterKey: "coordinator", descriptionAr: "حد التدريب." },
    ],
    screens: ["discover", "decide", "review", "result"].map((key) => ({ key, titleAr: `شاشة ${key}`, panels: [{ key: "main", titleAr: "المحتوى" }] })),
    steps: Array.from({ length: 8 }, (_, i) => ({ number: i + 1, titleAr: `خطوة ${i + 1}`, screenKey: i < 3 ? "discover" : i === 3 || i === 4 ? "decide" : i === 5 ? "review" : "result", actionsAr: ["راجع المعلومات"], userFields: [], exitConditions: ["شرط موثق"] })),
    exitConditions: { discoverToDecide: { requiredFactIds: ["fact_budget"], minimumFacts: 1 } },
    rules: { budget: { totalBudget: 12000, committedAmount: 1500, minReserve: 1000, eventReduction: 1000, allocations: [
      { initiativeKey: "event", threshold: 3000, variants: [{ variantKey: "full", amount: 5000 }, { variantKey: "reduced", amount: 3000 }, { variantKey: "deferred", amount: 0 }] },
      { initiativeKey: "training", threshold: 1800, variants: [{ variantKey: "full", amount: 3000 }, { variantKey: "reduced", amount: 1800 }, { variantKey: "deferred", amount: 0 }] },
      { initiativeKey: "volunteer", threshold: 2500, variants: [{ variantKey: "full", amount: 4000 }, { variantKey: "reduced", amount: 2500 }, { variantKey: "deferred", amount: 0 }] },
      { initiativeKey: "onboarding", threshold: 1500, variants: [{ variantKey: "full", amount: 2500 }, { variantKey: "reduced", amount: 1500 }, { variantKey: "deferred", amount: 0 }] },
    ] } }, validationRules: [{ ruleCode: "reserve_rule", descriptionAr: "الحفاظ على الاحتياطي الأدنى." }],
    events: [], consequences: [{ id: "balanced", trigger: "عند التنفيذ", descriptionAr: "نتيجة اختبار." }], revisionConditions: ["مراجعة اعتراض موثق."],
    outcomes: [{ id: "balanced", titleAr: "خطة متوازنة", descriptionAr: "نتيجة اختبار." }],
    report: { titleAr: "تقرير الاختبار", sections: [{ key: "reasoning", titleAr: "التبرير", criteria: ["اربط الدليل بالقرار."] }] },
    transferTest: { promptAr: "سؤال اختبار" }, acceptanceCriteria: ["تلبية القيود"],
  };
  const characters: ScenarioB["characters"] = ["treasurer", "coordinator"].map((key, index) => ({
    key, nameAr: `${index ? "منسق" : "أمين الصندوق"} ${marker}`, roleAr: "عضو اللجنة", avatarKey: key, active: true,
    knownFacts: [{ factId: index ? "fact_training" : "fact_budget", category: "constraint", textAr: index ? "الاحتياطي لا يقل عن 1000 وحدة." : `المبلغ المتاح للاختبار ${marker}.` }],
    unknownTopics: ["تفاصيل غير متاحة للشخصية"], interests: ["وضوح الخطة"], acceptanceCriteria: ["توثيق الاختيار"], objectionCriteria: ["غياب الدليل"], objections: [],
    clarificationCriteria: ["الحاجة إلى توضيح"], modificationCriteria: ["مخالفة قيد"], expectedResponses: ["إجابة مبنية على دليل"], followUpPrompts: ["ما دليلك؟"], dialogueLimits: ["لا تكشف معلومة غير مسجلة."],
    outOfScopeReplyAr: "لا أملك معلومة موثوقة عن هذا الموضوع.", questionTemplates: [{ id: `ask_${key}`, messageAr: `ما المعلومات المتاحة لديك؟ ${key}`, replyAr: "هذه معلومة ضمن نطاق الشخصية.", factIds: [index ? "fact_training" : "fact_budget"] }], suggestedRedirects: [],
  }));
  const b: ScenarioB = { metadata: { simulationNumber: 1, slug: "phase23-budget-test", version }, characters };
  return { a, b };
}

function request(base: string, method: string, path: string, token = "m1-test-a", body?: unknown) {
  return fetch(base + path, { method, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { "Content-Type": "application/json" } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
}
function parsed<T>(response: Response) { return response.json() as Promise<{ success: boolean; data: T; error: { code: string } | null; meta: unknown }>; }

test("pair validation requires a complete matching A/B", () => {
  const source = pair();
  assert.deepEqual(validatePair(source.a, source.b).issues, []);
  const invalid = pair(); invalid.b.metadata.version = 2;
  assert.equal(validatePair(invalid.a, invalid.b).valid, false);
  const invalidTemplate = pair(); invalidTemplate.b.characters[0].questionTemplates[0].factIds = ["unknown_fact"];
  assert.equal(validatePair(invalidTemplate.a, invalidTemplate.b).issues.some((x) => x.includes("absent du personnage")), true);
});

test("M2/M3 integration on a MongoDB replica set", { skip: !process.env.MIRAS_TEST_REPLICA_URI }, async (t) => {
  const uri = process.env.MIRAS_TEST_REPLICA_URI!;
  const direct = new MongoClient(uri.replace("?replicaSet=rs0", ""), { directConnection: true, serverSelectionTimeoutMS: 2000 });
  await direct.connect();
  try { await direct.db("admin").command({ replSetInitiate: { _id: "rs0", members: [{ _id: 0, host: new URL(uri).host }] } }); }
  catch (error) { if (!(error instanceof Error) || !/already initialized|already in use|AlreadyInitialized/i.test(error.message)) throw error; }
  await direct.close();
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  await client.connect();
  const db = client.db("miras_phase23_test");
  await ensureCollectionsAndIndexes(db);
  let dialogueSystem = "";
  const dialogueAi: GroqAdapter = {
    async completeJson<T>(input): Promise<T> {
      if (input.purpose === "character_dialogue") dialogueSystem = input.system;
      const messageAr = (input.context as { messageAr?: string }).messageAr;
      if (input.purpose === "character_dialogue" && messageAr === "can you explain the budget?") {
        return { scope: "in_scope", replyAr: "The available amount is v1.", factIds: ["fact_budget"] } as T;
      }
      if (input.purpose === "character_dialogue" && messageAr === "what can you answer?") {
        return { scope: "out_of_scope", replyAr: "That topic is outside my role.", factIds: [] } as T;
      }
      if (input.purpose === "character_dialogue" && messageAr === "how would you prioritize the spending?") {
        return { scope: "in_scope", replyAr: "I would first protect essential needs and compare each request against our shared priorities.", factIds: [] } as T;
      }
      throw new ApiError(503, "AI_PROVIDER_UNAVAILABLE");
    },
  };
  const repository = createRepository(client, db, dialogueAi);
  const http = app("http://localhost:5173", testIdentity, repository).listen(0, "127.0.0.1");
  t.after(async () => { await new Promise<void>((resolve) => http.close(() => resolve())); await db.dropDatabase(); await client.close(); });
  await once(http, "listening");
  const address = http.address(); assert(address && typeof address === "object");
  const base = `http://127.0.0.1:${address.port}`;

  assert.equal((await (await request(base, "GET", "/api/simulations")).json() as { data: unknown[] }).data.length, 0);
  assert.equal((await request(base, "GET", "/api/simulations/unpublished")).status, 404);
  const indexNames = await Promise.all(["simulations", "scenarioVersions", "characters", "simulationSessions", "decisionVersions", "reviewInteractions", "reports"].map(async (name) => (await db.collection(name).listIndexes().toArray()).map((x) => x.name)));
  assert.equal(indexNames.length, 7);
  assert(indexNames[0].includes("uq_simulations_slug"));

  const v1 = pair(1, "v1");
  assert.equal((await publishVersion(db, client, v1, manifest)), "published");
  assert.equal((await publishVersion(db, client, v1, manifest)), "unchanged");
  const first = await request(base, "POST", "/api/simulations/phase23-budget-test/sessions", "m1-test-a", {});
  assert.equal(first.status, 201);
  const firstData = await parsed<{ session: { _id: string; scenarioVersion: number } }>(first);
  const sessionId = firstData.data.session._id;
  assert.equal(firstData.data.session.scenarioVersion, 1);
  const v2 = pair(2, "v2");
  const simulationDocument = await db.collection("simulations").findOne({ slug: "phase23-budget-test" });
  assert(simulationDocument?._id instanceof ObjectId);
  await db.collection("characters").insertOne({ simulationId: simulationDocument._id, scenarioVersion: 2, key: "treasurer" });
  await assert.rejects(() => publishVersion(db, client, v2, { ...manifest, aSha256: "c".repeat(64), bSha256: "d".repeat(64) }));
  assert.equal(await db.collection("scenarioVersions").countDocuments({ simulationId: simulationDocument._id, version: 2 }), 0);
  assert.equal((await db.collection("simulations").findOne({ slug: "phase23-budget-test" }))?.scenarioVersion, 1);
  await db.collection("characters").deleteOne({ simulationId: simulationDocument._id, scenarioVersion: 2, key: "treasurer" });
  assert.equal((await publishVersion(db, client, v2, { ...manifest, aSha256: "c".repeat(64), bSha256: "d".repeat(64) })), "published");
  const changed = pair(2, "modified same version");
  await assert.rejects(() => publishVersion(db, client, changed, { ...manifest, aSha256: "e".repeat(64), bSha256: "f".repeat(64) }), { code: "SCENARIO_VERSION_IMMUTABLE" });
  assert.equal((await db.collection("simulations").findOne({ slug: "phase23-budget-test" }))?.scenarioVersion, 2);
  const pinned = await parsed<{ session: { scenarioVersion: number }; simulation: { titleAr: string } }>(await request(base, "GET", `/api/sessions/${sessionId}`));
  assert.equal(pinned.data.session.scenarioVersion, 1);
  assert.equal(pinned.data.simulation.titleAr, v1.a.simulation.titleAr);

  const catalog = await request(base, "GET", "/api/simulations?page=1&limit=20&skill=priorisation");
  assert.equal(catalog.status, 200);
  assert.equal((await parsed<unknown[]>(catalog)).data.length, 1);
  assert.equal((await request(base, "GET", "/api/simulations?page=0")).status, 400);
  const detail = await parsed<{ titleAr: string }>(await request(base, "GET", "/api/simulations/phase23-budget-test"));
  assert.equal(detail.data.titleAr, v2.a.simulation.titleAr);

  assert.deepEqual([firstData.data.session.scenarioVersion, "discover", "DISCOVERING", 0], [1, "discover", "DISCOVERING", 0]);
  assert.equal((await request(base, "GET", `/api/sessions/${sessionId}`, "m1-test-b")).status, 403);
  const resumed = await parsed<{ session: { scenarioVersion: number }; simulation: { titleAr: string } }>(await request(base, "GET", `/api/sessions/${sessionId}`));
  assert.equal(resumed.data.session.scenarioVersion, 1);
  assert.equal(resumed.data.simulation.titleAr, v1.a.simulation.titleAr);

  const discoveryResponse = await request(base, "GET", `/api/sessions/${sessionId}/discovery`);
  const discovery = await parsed<{ contextAr: string; characters: Array<{ key: string; questionTemplates: Array<{ id: string; messageAr: string }> }>; briefingAr: string }>(discoveryResponse);
  assert.equal(discovery.data.contextAr, v1.a.contextAr);
  assert.equal(JSON.stringify(discovery.data).includes("unknownTopics"), false);
  assert.equal(JSON.stringify(discovery.data).includes("objectionCriteria"), false);
  const questionCharacter = discovery.data.characters.find((character) => character.key === "treasurer")!;
  const question = questionCharacter.questionTemplates[0];
  const replyPath = `/api/sessions/${sessionId}/characters/${questionCharacter.key}/messages`;
  const firstReply = await parsed<{ newlyDiscoveredFacts: Array<{ factId: string }> }>(await request(base, "POST", replyPath, "m1-test-a", { templateId: question.id, messageAr: question.messageAr }));
  assert.equal(firstReply.data.newlyDiscoveredFacts.length, 1);
  const repeatedReply = await parsed<{ newlyDiscoveredFacts: unknown[] }>(await request(base, "POST", replyPath, "m1-test-a", { templateId: question.id, messageAr: question.messageAr }));
  assert.equal(repeatedReply.data.newlyDiscoveredFacts.length, 0);
  const unknown = await parsed<{ outOfKnowledgeScope: boolean; newlyDiscoveredFacts: unknown[] }>(await request(base, "POST", replyPath, "m1-test-a", { messageAr: "هل تعرف تفاصيل أخرى؟" }));
  assert.equal(unknown.data.outOfKnowledgeScope, true);
  assert.equal(unknown.data.newlyDiscoveredFacts.length, 0);
  const naturalQuestion = await parsed<{ outOfKnowledgeScope: boolean; replyAr: string }>(await request(base, "POST", replyPath, "m1-test-a", { messageAr: "can you explain the budget?" }));
  assert.equal(naturalQuestion.data.outOfKnowledgeScope, false);
  assert.equal(naturalQuestion.data.replyAr, "The available amount is v1.");
  const generatedGuidance = await parsed<{ outOfKnowledgeScope: boolean; replyAr: string; newlyDiscoveredFacts: unknown[] }>(await request(base, "POST", replyPath, "m1-test-a", { messageAr: "how would you prioritize the spending?" }));
  assert.equal(generatedGuidance.data.outOfKnowledgeScope, false);
  assert.match(generatedGuidance.data.replyAr, /protect essential needs/);
  assert.equal(generatedGuidance.data.newlyDiscoveredFacts.length, 0);
  assert.match(dialogueSystem, /سؤال كيفية اختيار بنود خفض الميزانية داخل الاختصاص.*in_scope/);
  const outOfScope = await parsed<{ outOfKnowledgeScope: boolean; replyAr: string }>(await request(base, "POST", replyPath, "m1-test-a", { messageAr: "what can you answer?" }));
  assert.equal(outOfScope.data.outOfKnowledgeScope, true);
  assert.equal(outOfScope.data.replyAr, "That topic is outside my role.");
  assert.equal((await parsed<{ totalCount: number }>(await request(base, "GET", `/api/sessions/${sessionId}/facts?characterKey=${questionCharacter.key}`))).data.totalCount, 1);

  const premature = await request(base, "PATCH", `/api/sessions/${sessionId}/step`, "m1-test-a", { targetStep: "result" });
  assert.equal(premature.status, 409);
  const next = await request(base, "PATCH", `/api/sessions/${sessionId}/step`, "m1-test-a", { targetStep: "decide" });
  assert.equal(next.status, 200);
  assert.equal((await request(base, "GET", `/api/sessions/${sessionId}/decision/current`)).status, 200);
  const allocations = [
    { initiativeKey: "event", amount: 5000, variantKey: "full" }, { initiativeKey: "training", amount: 1800, variantKey: "reduced" },
    { initiativeKey: "volunteer", amount: 2500, variantKey: "reduced" }, { initiativeKey: "onboarding", amount: 0, variantKey: "deferred" },
  ];
  const plan = { decisionType: "budget_allocation", payload: { allocations }, justification: { criteriaAr: "ترتيب الأولويات", evidenceUsed: [firstReply.data.newlyDiscoveredFacts[0].factId], tradeoffsAr: "تأجيل بند" } };
  const valid = await parsed<Validation>(await request(base, "POST", `/api/sessions/${sessionId}/decision/validate`, "m1-test-a", plan));
  assert.equal(valid.data.isValid, true);
  assert.equal(valid.data.calculatedState.applicableCap, 9500);
  const invalid = await parsed<Validation>(await request(base, "POST", `/api/sessions/${sessionId}/decision/validate`, "m1-test-a", { ...plan, payload: { allocations: allocations.map((a) => a.initiativeKey === "onboarding" ? { initiativeKey: a.initiativeKey, amount: 2500, variantKey: "full" } : a) } }));
  assert.equal(invalid.data.isValid, false);
  assert(invalid.data.violations.some((v) => v.ruleCode === "CAP_EXCEEDED"));
  assert.equal((await request(base, "POST", `/api/sessions/${sessionId}/decision/validate`, "m1-test-a", { ...plan, clientCalculatedCap: 999999 })).status, 400);
  assert.equal((await db.collection("decisionVersions").countDocuments({ sessionId: new ObjectId(sessionId) })), 0);
  assert.equal((await db.collection("simulationSessions").findOne({ _id: new ObjectId(sessionId) }))?.currentDecisionVersion, 0);

  const second = await parsed<{ session: { _id: string; scenarioVersion: number } }>(await request(base, "POST", "/api/simulations/phase23-budget-test/sessions", "m1-test-a", {}));
  assert.equal(second.data.session.scenarioVersion, 2);
  const secondSnapshot = await parsed<{ session: { scenarioVersion: number }; simulation: { titleAr: string } }>(await request(base, "GET", `/api/sessions/${second.data.session._id}`));
  assert.equal(secondSnapshot.data.session.scenarioVersion, 2);
  assert.equal(secondSnapshot.data.simulation.titleAr, v2.a.simulation.titleAr);
  const legacy = await request(base, "POST", "/api/simulations/phase23-budget-test/sessions", "m1-test-a", { userId: other });
  assert.equal(legacy.status, 400);
});
