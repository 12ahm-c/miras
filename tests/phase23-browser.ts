import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright-core";

const origin = "http://localhost:5173";
const sessionId = "65f2a1b3c4d5e6f7a8b9c801";
const evidence = path.resolve("docs/evidence");
const success = (data: unknown, meta: unknown = null) => ({ success: true, data, error: null, meta });
const cards = [
  { _id: "simulation-1", slug: "phase23-budget", titleAr: "إدارة ميزانية منظمة طلابية", titleFr: "Budget", descriptionAr: "خطة قابلة للتنفيذ ضمن قيود واضحة.", roleAr: "عضو اللجنة المالية", durationMinutes: { min: 10, max: 15 }, skills: ["التخطيط المالي"], scenarioVersion: 1, status: "published" },
  { _id: "simulation-2", slug: "phase23-space", titleAr: "التفاوض على مساحة مشتركة", titleFr: "Espace", descriptionAr: "اتفاق واضح على المواعيد والمسؤوليات.", roleAr: "ممثل المنظمة", durationMinutes: { min: 12, max: 18 }, skills: ["التفاوض"], scenarioVersion: 1, status: "published" },
  { _id: "simulation-3", slug: "phase23-urgent", titleAr: "قرار عاجل يؤثر في النشاط", titleFr: "Urgence", descriptionAr: "قارن البدائل تحت ضغط الوقت.", roleAr: "عضو فريق القيادة", durationMinutes: { min: 10, max: 15 }, skills: ["إدارة الأزمات"], scenarioVersion: 1, status: "published" },
];
const discovery = {
  contextAr: "تستعد منظمتكم الطلابية لفصل جديد.",
  briefingAr: "مجموع طلبات المبادرات أكبر من المبلغ المتاح.",
  objectiveAr: "أعد خطة ميزانية قابلة للتنفيذ.",
  deadlineAr: "قبل اجتماع اللجنة.",
  resources: [{ key: "budget", labelAr: "الميزانية الكلية", value: 12000, unitAr: "وحدة" }],
  visibleConstraints: [{ key: "reserve", labelAr: "احتفظ باحتياطي لا يقل عن 1000 وحدة." }],
  itemsToExamine: [
    { key: "event", titleAr: "فعالية مفتوحة", requestedAmount: 5000 },
    { key: "training", titleAr: "برنامج التدريب", requestedAmount: 3000 },
    { key: "volunteer", titleAr: "مبادرة تطوعية", requestedAmount: 4000 },
    { key: "onboarding", titleAr: "تهيئة الأعضاء الجدد", requestedAmount: 2500 },
  ],
  characters: [
    { key: "treasurer", nameAr: "أمين الصندوق", roleAr: "مسؤول الحسابات والقيود المالية", questionTemplates: [{ id: "ask-budget", messageAr: "ما المبلغ المتاح للتوزيع؟" }] },
    { key: "coordinator", nameAr: "منسق التدريب", roleAr: "مسؤول التدريب", questionTemplates: [{ id: "ask-training", messageAr: "ما احتياج التدريب؟" }] },
  ],
  discoveredFacts: [],
};
const facts = { facts: [{ factId: "fact-budget", sourceCharacterKey: "treasurer", sourceNameAr: "أمين الصندوق", category: "constraint", textAr: "المتاح 9500 وحدة بعد الالتزامات والاحتياطي.", discoveredAt: "2026-12-16T00:00:00.000Z" }], totalCount: 1 };
const decision = {
  sessionStatus: "DECIDING", decisionType: "budget_allocation", currentVersionNumber: 0,
  activeConstraints: { totalBudget: 12000, committedAmount: 1500, minReserve: 1000, applicableCap: 9500, eventApplied: false },
  latestDecision: null, itemsToExamine: discovery.itemsToExamine,
  allocationOptions: [
    { initiativeKey: "event", threshold: 3000, variants: [{ variantKey: "full", amount: 5000 }, { variantKey: "reduced", amount: 3000 }, { variantKey: "deferred", amount: 0 }] },
    { initiativeKey: "training", threshold: 1800, variants: [{ variantKey: "full", amount: 3000 }, { variantKey: "reduced", amount: 1800 }, { variantKey: "deferred", amount: 0 }] },
    { initiativeKey: "volunteer", threshold: 2500, variants: [{ variantKey: "full", amount: 4000 }, { variantKey: "reduced", amount: 2500 }, { variantKey: "deferred", amount: 0 }] },
    { initiativeKey: "onboarding", threshold: 1500, variants: [{ variantKey: "full", amount: 2500 }, { variantKey: "reduced", amount: 1500 }, { variantKey: "deferred", amount: 0 }] },
  ],
  discoveredFacts: facts.facts,
};
const snapshot = (step: "discover" | "decide") => ({
  session: { _id: sessionId, currentStep: step, scenarioVersion: 1, status: step === "decide" ? "DECIDING" : "DISCOVERING" },
  simulation: { titleAr: cards[0].titleAr, slug: cards[0].slug, roleAr: cards[0].roleAr, stepLabelAr: "وزع الميزانية", decisionType: "budget_allocation" },
  navigation: { canAccessDiscover: true, canAccessDecide: true, canAccessReview: false, canAccessResult: false },
});

async function run() {
  await mkdir(evidence, { recursive: true });
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await page.addInitScript(() => sessionStorage.setItem("testIdentity", "a"));
    let step: "discover" | "decide" = "discover";
    let createCount = 0;
    let validationCount = 0;
    let failNextValidation = false;
    let resolveFirstRequest!: () => void;
    const firstRequestSeen = new Promise<void>((resolve) => { resolveFirstRequest = resolve; });
    let releaseFirstResponse!: () => void;
    const firstResponseReleased = new Promise<void>((resolve) => { releaseFirstResponse = resolve; });

    await page.route("**/api/**", async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      const method = request.method();
      const data = (value: unknown, status = 200) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(success(value)) });
      if (url.pathname === "/api/simulations" && method === "GET") return data(cards);
      if (url.pathname === "/api/simulations/phase23-budget/sessions" && method === "POST") {
        createCount++;
        assert.equal(request.headers().authorization, "Bearer m1-test-a");
        await new Promise((resolve) => setTimeout(resolve, 180));
        return data({ session: { _id: sessionId } }, 201);
      }
      if (url.pathname === `/api/sessions/${sessionId}` && method === "GET") return data(snapshot(step));
      if (url.pathname === `/api/sessions/${sessionId}/discovery` && method === "GET") return data(discovery);
      if (url.pathname === `/api/sessions/${sessionId}/facts` && method === "GET") return data(facts);
      if (url.pathname === `/api/sessions/${sessionId}/decision/current` && method === "GET") return data(decision);
      if (url.pathname === `/api/sessions/${sessionId}/step` && method === "PATCH") {
        step = (request.postDataJSON() as { targetStep: "discover" | "decide" }).targetStep;
        return data({ session: { currentStep: step, status: step === "decide" ? "DECIDING" : "DISCOVERING" } });
      }
      if (url.pathname === `/api/sessions/${sessionId}/decision/validate` && method === "POST") {
        validationCount++;
        if (validationCount === 1) {
          resolveFirstRequest();
          await firstResponseReleased;
          return data({ isValid: false, calculatedState: {}, violations: [{ ruleCode: "STALE", field: "justification.criteriaAr", messageAr: "استجابة قديمة يجب تجاهلها." }] });
        }
        if (failNextValidation) { failNextValidation = false; return route.abort("failed"); }
        return data({ isValid: false, calculatedState: {}, violations: [{ ruleCode: "CURRENT", field: "justification.criteriaAr", messageAr: "عدّل معيار الاختيار قبل المتابعة." }] });
      }
      return data(null, 404);
    });

    await page.goto(`${origin}/simulations`);
    await page.getByRole("heading", { name: "اختر محاكاة" }).waitFor();
    assert.equal(await page.locator(".simulation-card").count(), 3);
    assert.equal(await page.locator(".catalog-grid").evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length), 3);
    assert((await page.locator(".logo").boundingBox())!.x > 1400, "RTL brand mark should align at the right side of the header");
    assert.equal(await page.locator(".progress-footer").count(), 0, "the host catalog has no internal stepper");
    await page.screenshot({ path: path.join(evidence, "phase1-host-16-9-mock.png") });
    await page.setViewportSize({ width: 768, height: 1024 });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "tablet catalog layout must not overflow horizontally");
    await page.screenshot({ path: path.join(evidence, "phase1-host-tablet-mock.png") });
    await page.setViewportSize({ width: 1920, height: 1080 });
    const startButton = page.getByRole("button", { name: "ابدأ المحاكاة" }).first();
    await startButton.evaluate((button) => { button.dispatchEvent(new MouseEvent("click", { bubbles: true })); button.dispatchEvent(new MouseEvent("click", { bubbles: true })); });
    await page.getByRole("heading", { name: discovery.contextAr }).waitFor();
    assert.equal(createCount, 1, "rapid clicks must create one session");
    assert.match(page.url(), /\/simulations\/phase23-budget\/discover$/);
    assert.equal(await page.locator(".progress-footer").count(), 1, "internal screens show the four-space stepper");
    await page.screenshot({ path: path.join(evidence, "phase1-session-16-9-mock.png") });
    await page.screenshot({ path: path.join(evidence, "phase23-discovery-16-9-mock.png") });
    assert.equal(await page.locator(".avatar-illustration[aria-hidden='true']").count(), 2, "character cards use decorative SVG portraits");
    assert.equal(await page.locator("button svg:not([aria-hidden='true'])").count(), 0, "decorative SVG icons are hidden from assistive technology");
    assert.equal(await page.locator("button").evaluateAll((buttons) => buttons.filter((button) => !button.textContent?.trim() && !button.getAttribute("aria-label")).length), 0, "icon-only buttons have accessible names");
    await page.keyboard.press("Tab");
    assert(await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.matches(":focus-visible")), "keyboard focus must remain visible");

    await page.setViewportSize({ width: 768, height: 1024 });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "tablet discovery layout must not overflow horizontally");
    await page.screenshot({ path: path.join(evidence, "phase1-session-tablet-mock.png") });
    await page.screenshot({ path: path.join(evidence, "phase23-discovery-tablet-mock.png") });
    await page.setViewportSize({ width: 390, height: 844 });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "mobile discovery layout must not overflow horizontally");
    await page.setViewportSize({ width: 1920, height: 1080 });

    await page.getByRole("button", { name: "متابعة إلى القرار" }).click();
    await page.getByRole("heading", { name: discovery.objectiveAr }).waitFor();
    await page.screenshot({ path: path.join(evidence, "phase23-decision-16-9-mock.png") });
    await page.setViewportSize({ width: 768, height: 1024 });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "tablet decision layout must not overflow horizontally");
    await page.screenshot({ path: path.join(evidence, "phase23-decision-tablet-mock.png") });
    await page.setViewportSize({ width: 1920, height: 1080 });

    const criteria = page.getByLabel("معايير الاختيار");
    const tradeoffs = page.getByLabel("المفاضلات التي قبلتها");
    await criteria.fill("معايير النسخة الأولى");
    await tradeoffs.fill("مفاضلات النسخة الأولى");
    const validate = page.getByRole("button", { name: "تحقق من الخطة" });
    await validate.click();
    await firstRequestSeen;
    await criteria.fill("معايير النسخة الثانية");
    await validate.click();
    await page.getByText("عدّل معيار الاختيار قبل المتابعة.", { exact: true }).waitFor();
    releaseFirstResponse();
    await page.waitForTimeout(120);
    assert.equal(await page.getByText("استجابة قديمة يجب تجاهلها.").count(), 0);
    assert.equal(await criteria.inputValue(), "معايير النسخة الثانية", "validation must preserve edited text");
    assert.equal(await criteria.getAttribute("aria-invalid"), "true");
    assert((await criteria.getAttribute("aria-describedby"))?.includes("validation-criteriaAr"));

    failNextValidation = true;
    await criteria.fill("معايير محفوظة بعد انقطاع الشبكة");
    await validate.click();
    await page.getByRole("alert").filter({ hasText: "تعذر التحقق من الخطة" }).waitFor();
    assert.equal(await criteria.inputValue(), "معايير محفوظة بعد انقطاع الشبكة");

    await page.goto(`${origin}/sessions/${sessionId}`);
    await page.getByRole("heading", { name: discovery.objectiveAr }).waitFor();
    assert.match(page.url(), /\/simulations\/phase23-budget\/decide$/);
    await page.screenshot({ path: path.join(evidence, "phase23-resume-decision-16-9-mock.png") });
    await page.setViewportSize({ width: 768, height: 1024 });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "tablet resume layout must not overflow horizontally");
    await page.screenshot({ path: path.join(evidence, "phase23-resume-decision-tablet-mock.png") });
    await page.setViewportSize({ width: 480, height: 405 });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "the half-width viewport used for the 200% zoom check must not overflow horizontally");
    assert((await page.locator("svg:visible").count()) > 0, "SVG icons remain visible at the half-width viewport");
    await page.screenshot({ path: path.join(evidence, "phase1-session-200percent-viewport-mock.png") });
    await page.getByRole("button", { name: "المحاكاة" }).click();
    await page.getByRole("heading", { name: "اختر محاكاة" }).waitFor();
    assert.equal(await page.evaluate(() => sessionStorage.getItem("sessionId")), null, "returning to host clears the session reference");
    console.log("Browser checks passed: single session creation, resume, RTL layouts, SVG names, stale validation, field association, network error and preserved input.");
  } finally {
    await browser.close();
  }
}

run().catch((error) => { console.error(error); process.exitCode = 1; });
