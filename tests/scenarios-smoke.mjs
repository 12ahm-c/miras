import assert from "node:assert/strict";

const origin = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const headers = { authorization: "Bearer m1-test-a", "content-type": "application/json" };

async function api(method, route, payload) {
  const response = await fetch(`${origin}${route}`, {
    method,
    headers,
    ...(payload === undefined ? {} : { body: JSON.stringify(payload) }),
  });
  const envelope = await response.json();
  if (!response.ok || !envelope.success) throw new Error(`${method} ${route}: ${envelope.error?.code ?? response.status}`);
  return envelope.data;
}

async function start(slug) {
  const response = await api("POST", `/api/simulations/${slug}/sessions`, {});
  return response.session._id;
}
async function ask(id, characterKey, templateId, discovery) {
  const person = discovery.characters.find((entry) => entry.key === characterKey);
  const template = person?.questionTemplates.find((entry) => entry.id === templateId);
  assert.ok(template, `missing question template ${characterKey}/${templateId}`);
  return api("POST", `/api/sessions/${id}/characters/${characterKey}/messages`, { templateId, messageAr: template.messageAr });
}
async function completeStructured(id, decisionType, payload, justification, expectedPartyCount) {
  const validation = await api("POST", `/api/sessions/${id}/decision/validate`, { decisionType, payload, justification });
  assert.equal(validation.isValid, true, validation.violations.map((item) => item.messageAr).join(" | "));
  await api("POST", `/api/sessions/${id}/decision/versions`, { decisionType, payload, justification, changeReason: "initial" });
  const review = await api("GET", `/api/sessions/${id}/review/current`);
  assert.equal(review.participantsSummary.length, expectedPartyCount);
  assert.equal(review.meetingProgress.acceptedCount, expectedPartyCount);
  await api("PATCH", `/api/sessions/${id}/step`, { targetStep: "result" });
  assert.equal((await api("GET", `/api/sessions/${id}/result`)).canApprove, true);
  await api("POST", `/api/sessions/${id}/approve`, { finalJustificationAr: "اعتمدت الخطة بعد مراجعة القيود والموافقات المسجلة." });
  await api("POST", `/api/sessions/${id}/execute`, {});
  const result = await api("GET", `/api/sessions/${id}/result`);
  const report = await api("GET", `/api/sessions/${id}/report`);
  assert.equal(result.sessionStatus, "COMPLETED");
  assert.ok(result.outcome);
  assert.ok(Object.keys(report.skillIndicators).length >= 5);
  return { review, result, report };
}

const sim3 = await start("shared-space-negotiation");
const discovery3 = await api("GET", `/api/sessions/${sim3}/discovery`);
await ask(sim3, "other_organization", "availability", discovery3);
await ask(sim3, "club_equipment", "protect_equipment", discovery3);
await ask(sim3, "facilities_coordinator", "projector_and_booking", discovery3);
const facts3 = (await api("GET", `/api/sessions/${sim3}/facts`)).facts;
await api("PATCH", `/api/sessions/${sim3}/step`, { targetStep: "decide" });
const justification3 = {
  criteriaAr: "اخترت مواعيد غير متداخلة بعد التحقق من احتياجات المجموعات وقواعد القاعة.",
  evidenceUsed: facts3.map((fact) => fact.factId),
  tradeoffsAr: "تنازلت منظمتنا عن الفترة A واستخدمنا D بعد التحقق من جهاز العرض.",
};
const flow3 = await completeStructured(sim3, "shared_space_schedule", {
  groupSlots: { userOrg: "D", otherOrg: "B", club: "A" },
  agreements: { userOrg: true, otherOrg: true, club: true, facilities: true },
  supervisorConfirmed: true, projectorConfirmed: true, equipmentLocked: true,
  handoffResponsible: "ممثل منظمتنا", resetPlan: "توثيق حالة القاعة وإغلاق الخزانة.",
  contingencyAr: "تثبيت فترة بديلة بموافقة الطرف المتأثر.",
}, justification3, 3);

const sim5 = await start("urgent-activity-decision");
const discovery5 = await api("GET", `/api/sessions/${sim5}/discovery`);
for (const [characterKey, templateId] of [
  ["event_coordinator", "workshop_plan"], ["facilities_officer", "available_rooms"],
  ["budget_owner", "budget_and_approval"], ["participant_representative", "attendance_and_access"],
  ["participant_representative", "postponement_effect"], ["organization_president", "decision_authority"],
]) await ask(sim5, characterKey, templateId, discovery5);
const facts5 = (await api("GET", `/api/sessions/${sim5}/facts`)).facts;
await api("PATCH", `/api/sessions/${sim5}/step`, { targetStep: "decide" });
const justification5 = {
  criteriaAr: "اخترت الموقع الذي يستوعب الحضور ويراعي الوصول، مع تعديل النشاط والحصول على الموافقات.",
  evidenceUsed: facts5.map((fact) => fact.factId),
  tradeoffsAr: "استبدلت العرض ببطاقات ولوحة وصرفت 120 وحدة بعد التأكيد والاعتماد.",
};
const flow5 = await completeStructured(sim5, "urgent_response", {
  option: "annex", safeHold: true, attendees: 18, activityAdapted: true, materialsReady: true,
  budgetConfirmed: true, leaderApproval: true, participantConsent: false, effectAcknowledged: false,
  participantsNotified: true, fallbackAr: "أوقف بدء الورشة وأبلغ الحاضرين إن تعذر تجهيز المواد البديلة.",
}, justification5, 5);

console.log(JSON.stringify({
  api: origin,
  simulation3: { status: flow3.result.sessionStatus, facts: facts3.length, acceptedParties: flow3.review.meetingProgress.acceptedCount, reportIndicators: Object.keys(flow3.report.skillIndicators).length },
  simulation5: { status: flow5.result.sessionStatus, facts: facts5.length, acceptedParties: flow5.review.meetingProgress.acceptedCount, reportIndicators: Object.keys(flow5.report.skillIndicators).length },
}));
