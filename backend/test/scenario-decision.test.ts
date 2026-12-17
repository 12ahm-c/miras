import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import { test } from "node:test";
import type { ScenarioA } from "../src/scenarios/schema.js";
import { validateScenarioDecision } from "../src/rules/scenario-decision.js";

function scenario(file: string): ScenarioA {
  return (JSON.parse(readFileSync(file, "utf8")) as { a: ScenarioA }).a;
}
const shared = scenario("backend/scenarios/data/shared-space-negotiation-v1.normalized.json");
const urgent = scenario("backend/scenarios/data/urgent-activity-decision-v1.normalized.json");
const budget = scenario("backend/scenarios/data/student-budget-v1.normalized.json");
const sharedFacts = shared.discoverableInformation.map((fact) => fact.factId);
const urgentFacts = urgent.discoverableInformation.map((fact) => fact.factId);
const reason = { criteriaAr: "اخترت الموعد بناءً على التوفر وموافقة الأطراف والقيود التشغيلية.", evidenceUsed: ["main_room_closed", "confirmed_attendance"], tradeoffsAr: "أبلغت الأطراف بالأثر وجهزت بديلًا مناسبًا." };
function checkScenarioDecision(...args: Parameters<typeof validateScenarioDecision>) {
  const result = validateScenarioDecision(...args);
  if (!("isValid" in result)) throw new Error("Scenario decision was not available for validation");
  return result;
}

test("simulation 3 accepts a non-overlapping, consented schedule with protected equipment", () => {
  const valid = checkScenarioDecision(shared, false, sharedFacts, {
    decisionType: "shared_space_schedule",
    payload: {
      groupSlots: { userOrg: "D", otherOrg: "B", club: "A" },
      agreements: { userOrg: true, otherOrg: true, club: true, facilities: true },
      supervisorConfirmed: true, projectorConfirmed: true, equipmentLocked: true,
      handoffResponsible: "ممثل منظمتنا", resetPlan: "توثيق الحالة وإغلاق الخزانة.", contingencyAr: "تأجيل التثبيت حتى موافقة المتأثرين.",
    },
    justification: { ...reason, evidenceUsed: ["other_org_tuesday_b", "facility_registration", "club_equipment_access"] },
  });
  assert.equal(valid.isValid, true);
});

test("simulation 3 rejects overlapping times", () => {
  const invalid = checkScenarioDecision(shared, false, sharedFacts, {
    decisionType: "shared_space_schedule",
    payload: {
      groupSlots: { userOrg: "A", otherOrg: "A", club: "C" },
      agreements: { userOrg: true, otherOrg: true, club: true, facilities: true },
      supervisorConfirmed: true, projectorConfirmed: false, equipmentLocked: true,
      handoffResponsible: "ممثل منظمتنا", resetPlan: "توثيق الحالة وإغلاق الخزانة.", contingencyAr: "استخدام فترة بديلة بموافقة الأطراف.",
    },
    justification: { ...reason, evidenceUsed: ["other_org_tuesday_b", "facility_registration", "club_equipment_access"] },
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.violations.some((item) => item.ruleCode === "SLOT_COLLISION"));
});

test("simulation 5 permits the accessible annex only with approvals and its adapted materials", () => {
  const valid = checkScenarioDecision(urgent, false, urgentFacts, {
    decisionType: "urgent_response",
    payload: {
      option: "annex", safeHold: true, attendees: 18, activityAdapted: true, materialsReady: true,
      budgetConfirmed: true, leaderApproval: true, participantConsent: false, effectAcknowledged: false,
      participantsNotified: true, fallbackAr: "أوقف البدء وأبلغ الحاضرين إن تعذر تجهيز المواد.",
    },
    justification: { ...reason, evidenceUsed: ["annex_room", "emergency_budget", "approval_authority", "access_needs"] },
  });
  assert.equal(valid.isValid, true);
});

test("simulation 5 rejects an unsafe response and an overcrowded small room", () => {
  const invalid = checkScenarioDecision(urgent, false, urgentFacts, {
    decisionType: "urgent_response",
    payload: {
      option: "small", safeHold: false, attendees: 18, activityAdapted: false, materialsReady: false,
      budgetConfirmed: false, leaderApproval: false, participantConsent: false, effectAcknowledged: false,
      participantsNotified: false, fallbackAr: "أوقف النشاط وأبلغ المشاركين.",
    },
    justification: { ...reason, evidenceUsed: ["small_room", "confirmed_attendance", "access_needs", "approval_authority"] },
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.violations.some((item) => item.ruleCode === "SAFETY_HOLD_REQUIRED"));
  assert.ok(invalid.violations.some((item) => item.ruleCode === "CAPACITY_EXCEEDED"));
});

test("simulation 5 records the four attendees affected by postponement", () => {
  const valid = checkScenarioDecision(urgent, false, urgentFacts, {
    decisionType: "urgent_response",
    payload: {
      option: "postpone", safeHold: true, attendees: 14, activityAdapted: false, materialsReady: false,
      budgetConfirmed: false, leaderApproval: true, participantConsent: false, effectAcknowledged: true,
      participantPlanAr: "سأتواصل مع الأربعة الذين لا يستطيعون الحضور وأوضح لهم أثر التأجيل وخيار المتابعة.",
      participantsNotified: true, fallbackAr: "أعيد التواصل مع من تعذر عليهم الحضور.",
    },
    justification: { ...reason, evidenceUsed: ["postponement_attendance", "approval_authority"] },
  });
  assert.equal(valid.isValid, true);
  assert.equal(valid.calculatedState.expectedAttendees, 14);
});

test("simulation 5 can use the small room only with participant consent and a named impact plan", () => {
  const valid = checkScenarioDecision(urgent, false, urgentFacts, {
    decisionType: "urgent_response",
    payload: {
      option: "small", safeHold: true, attendees: 16, activityAdapted: false, materialsReady: false,
      budgetConfirmed: false, leaderApproval: true, participantConsent: true, effectAcknowledged: true,
      participantPlanAr: "تواصلت مع المشاركين المتأثرين، وسجلت موافقتهم وخطتهم البديلة للمشاركة.",
      participantsNotified: true, fallbackAr: "أوقف النشاط وأبلغ المشاركين إذا لم يتم تأكيد العدد.",
    },
    justification: { ...reason, evidenceUsed: ["small_room", "confirmed_attendance", "access_needs", "approval_authority"] },
  });
  assert.equal(valid.isValid, true, valid.violations.map((item) => item.messageAr).join(" | "));
  assert.equal(valid.calculatedState.expectedAttendees, 16);
});

test("budget validation accepts a plan at the post-event cap and rejects an over-cap proposal", () => {
  const valid = validateBudget(budget, true, [], {
    decisionType: "budget_allocation",
    payload: { allocations: [
      { initiativeKey: "event", amount: 3000, variantKey: "reduced" },
      { initiativeKey: "training", amount: 3000, variantKey: "full" },
      { initiativeKey: "volunteer", amount: 2500, variantKey: "reduced" },
      { initiativeKey: "onboarding", amount: 0, variantKey: "deferred" },
    ] },
    justification: { criteriaAr: "حافظت على الخدمات الأساسية بعد تأخر الدعم.", evidenceUsed: [], tradeoffsAr: "أجلت التهيئة مؤقتًا مع توثيق أثرها." },
  });
  assert.equal("isValid" in valid && valid.isValid, true);
  if ("calculatedState" in valid) assert.equal(valid.calculatedState.applicableCap, 8500);

  const invalid = validateBudget(budget, true, [], {
    decisionType: "budget_allocation",
    payload: { allocations: [
      { initiativeKey: "event", amount: 5000, variantKey: "full" },
      { initiativeKey: "training", amount: 3000, variantKey: "full" },
      { initiativeKey: "volunteer", amount: 2500, variantKey: "reduced" },
      { initiativeKey: "onboarding", amount: 0, variantKey: "deferred" },
    ] },
    justification: { criteriaAr: "راجعت المقترح.", evidenceUsed: [], tradeoffsAr: "سجلت أثره المالي." },
  });
  assert.equal("isValid" in invalid && invalid.isValid, false);
  if ("violations" in invalid) assert.ok(invalid.violations.some((item) => item.ruleCode === "CAP_EXCEEDED"));
});
import { validateBudget } from "../src/rules/budget.js";
