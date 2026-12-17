import { chromium } from "playwright-core";
import assert from "node:assert/strict";
async function run() {
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(30000);
    page.on("pageerror", (e) => console.error(e.message));
    page.on("requestfailed", (r) =>
      console.log(r.url(), r.failure()?.errorText),
    );
    const url = "http://localhost:5173";
    const titleText = "إدارة ميزانية منظمة طلابية";
    const title = page.locator(".breadcrumb").getByText(titleText);
    await page.goto(url + "/sessions/65f2a1b3c4d5e6f7a8b9c101");
    await title.waitFor();
    assert.equal(page.url(), url + "/simulations/student-budget/discover");
    await page.reload();
    await title.waitFor();
    assert.equal(page.url(), url + "/simulations/student-budget/discover");
    for (const width of [1280, 768, 390]) {
      await page.setViewportSize({ width, height: 800 });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    const select = page.getByRole("combobox");
    const sessionRequest = "http://localhost:3000/api/sessions/65f2a1b3c4d5e6f7a8b9c101";
    const denied = page.waitForResponse((r) => r.url() === sessionRequest && r.status() === 403);
    await select.selectOption("b");
    await denied;
    await page.getByRole("alert").waitFor();
    const deniedOnReload = page.waitForResponse((r) => r.url() === sessionRequest && r.status() === 403);
    await page.reload();
    await deniedOnReload;
    await page.getByRole("alert").waitFor();
    assert.equal(await title.count(), 0);
    assert(
      !(await page.locator("body").innerText()).includes("عضو اللجنة المالية"),
    );
    const unauthenticated = page.waitForResponse((r) => r.url() === sessionRequest && r.status() === 401);
    await select.selectOption("");
    await unauthenticated;
    await page.getByRole("alert").waitFor();
    const authorized = page.waitForResponse((r) => r.url() === sessionRequest && r.status() === 200);
    await select.selectOption("a");
    await authorized;
    await title.waitFor();
    await page.getByText("مغادرة الاجتماع").click();
    assert.equal(await title.count(), 0);
    await page.goto(url + "/sessions/65f2a1b3c4d5e6f7a8b9c101");
    await title.waitFor();
    console.log("Edge OK — routes, reload, RTL widths, A/B/guest, exit");
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
