import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const origin = process.argv[2] ?? "http://localhost:5173";
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1365, height: 900 } });
  page.setDefaultTimeout(30000);
  await page.addInitScript(() => sessionStorage.setItem("testIdentity", "a"));
  page.on("pageerror", (error) => { throw error; });
  page.on("requestfailed", (request) => console.error(`request failed: ${request.method()} ${request.url()} ${request.failure()?.errorText}`));
  await page.goto(`${origin}/simulations`);
  await page.getByRole("heading", { name: "اختر محاكاة" }).waitFor();
  for (const title of ["التفاوض على استخدام مساحة مشتركة", "قرار عاجل يؤثر في نشاط المنظمة الطلابية"]) {
    try { await page.getByRole("heading", { name: title }).waitFor({ timeout: 45000 }); }
    catch { throw new Error(`Catalog did not load ${title}: ${await page.locator("body").innerText()}`); }
  }

  async function openSimulation(title) {
    const card = page.locator(".simulation-card").filter({ hasText: title });
    const startButton = card.getByRole("button", { name: "ابدأ المحاكاة" });
    if (!(await startButton.isEnabled())) throw new Error(`Start button disabled for ${title}: ${await card.innerText()}`);
    await startButton.evaluate((element) => element.click());
    try { await page.locator(".breadcrumb").getByText(title).waitFor({ timeout: 45000 }); }
    catch { throw new Error(`Could not start ${title}: ${await page.locator("body").innerText()}`); }
  }
  async function ask(characterName, prompt) {
    await page.locator(".character-card").filter({ hasText: characterName }).click();
    await page.getByRole("button", { name: prompt, exact: true }).click();
    await page.locator(".chat-turn .answer-bubble").waitFor();
  }
  async function chooseEvidence(factIds) {
    for (const factId of factIds) await page.locator(`.evidence-list input[data-fact-id="${factId}"]`).check();
  }
  async function reviewAndFinish() {
    await page.getByRole("button", { name: "تحقق من القرار" }).click();
    try { await page.getByText("القرار مستوفٍ للقواعد الأولية").waitFor({ timeout: 8000 }); }
    catch { throw new Error(`Decision validation did not pass. Visible page text: ${await page.locator("body").innerText()}`); }
    await page.getByRole("button", { name: "إرسال للمراجعة" }).click();
    await page.getByText("اكتملت مراجعة الأطراف").waitFor();
    await page.getByRole("button", { name: "متابعة إلى النتيجة" }).click();
    await page.getByLabel("التبرير النهائي للاعتماد").fill("اعتمدت القرار بعد مراجعة المعلومات وموافقات الأطراف.");
    await page.getByRole("button", { name: "اعتمد الخطة" }).click();
    await page.getByRole("button", { name: "نفّذ القرار داخل المحاكاة" }).waitFor();
    await page.getByRole("button", { name: "نفّذ القرار داخل المحاكاة" }).click();
    await page.getByText("تقرير القرار ومؤشرات الأداء").waitFor();
  }

  await openSimulation("التفاوض على استخدام مساحة مشتركة");
  await ask("ممثل المنظمة الطلابية الأخرى", "ما الفترات التي يستطيع فريقكم استخدامها؟");
  await ask("مسؤول النادي صاحب المعدات", "كيف يمكن استخدام القاعة مع حماية معدات النادي؟");
  await ask("مسؤول المرافق والأنشطة", "هل جهاز العرض متاح في موعد بديل، ومن يعتمد الجدول؟");
  await page.getByRole("button", { name: "متابعة إلى القرار" }).click();
  await page.locator(".decision-main select").nth(0).selectOption("D");
  await page.locator(".decision-main select").nth(1).selectOption("B");
  await page.locator(".decision-main select").nth(2).selectOption("A");
  for (const label of [
    "أكد ممثل المنظمة الأخرى موافقته", "وافق مسؤول النادي على الموعد وحماية المعدات",
    "وافق مسؤول المرافق على تسجيل الجدول", "تحققت من توفر جهاز العرض في الموعد المختار",
  ]) await page.getByLabel(label).check();
  await chooseEvidence(["other_org_tuesday_b", "club_equipment_access", "facility_registration"]);
  await page.getByLabel("معايير اختيار القرار").fill("اخترت جدولًا غير متداخل يراعي جهاز العرض وتوفر الأطراف.");
  await page.getByLabel("المفاضلات والأثر المتوقع").fill("تنازلت منظمتنا عن الفترة A واستخدمنا الفترة D.");
  await reviewAndFinish();
  await page.getByText("أتقنت مهارة التفاوض").waitFor();

  await page.getByRole("button", { name: "مغادرة الاجتماع" }).click();
  await openSimulation("قرار عاجل يؤثر في نشاط المنظمة الطلابية");
  await ask("منسق الفعالية", "ما هدف الورشة وكيف يمكن تعديل البرنامج؟");
  await ask("مسؤول المرافق", "ما القاعات المتاحة وما سعة كل واحدة؟");
  await ask("مسؤول الميزانية", "ما رصيد الطوارئ وما شروط صرف تكلفة المواد؟");
  await ask("ممثل المشاركين", "ما عدد الحضور المؤكد وما احتياجات الوصول؟");
  await ask("ممثل المشاركين", "ما أثر التأجيل على الحاضرين؟");
  await ask("رئيسة المنظمة", "من يعتمد تغيير المكان والبرنامج والمصروف؟");
  await page.getByRole("button", { name: "متابعة إلى القرار" }).click();
  for (const label of [
    "أكد منسق الفعالية تجهيز المواد خلال 15 دقيقة", "أكد مسؤول الميزانية توفر 120 وحدة من رصيد الطوارئ",
    "اعتمدت رئيسة المنظمة تغيير المكان أو البرنامج أو التأجيل", "أرسلت للمشاركين إشعارًا واضحًا بالمكان أو الموعد والبرنامج",
  ]) await page.getByLabel(label).check();
  await chooseEvidence(["annex_room", "emergency_budget", "approval_authority", "access_needs"]);
  await page.getByLabel("معايير اختيار القرار").fill("اخترت القاعة الملحقة لأنها تستوعب الحضور وتراعي الوصول.");
  await page.getByLabel("المفاضلات والأثر المتوقع").fill("استبدلت العرض بنشاط عملي وصرفت 120 وحدة بعد الموافقات.");
  await reviewAndFinish();
  await page.getByText("أتقنت مهارة اتخاذ القرار العاجل").waitFor();
  console.log("Browser smoke passed: catalog, discovery, decision, review, approval, result, and report for simulations 3 and 5.");
} finally {
  await browser.close();
}
