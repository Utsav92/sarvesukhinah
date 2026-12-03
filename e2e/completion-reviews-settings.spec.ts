import { test, expect, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";

const helper = (...a: string[]) => execFileSync("npx", ["tsx", "e2e/helper.mts", ...a], { encoding: "utf8" });
const run = Date.now();
const pandit = `e2e-cr-pandit-${run}@example.test`, cust = `e2e-cr-cust-${run}@example.test`, admin = `e2e-cr-admin-${run}@example.test`;
const PW = "correct-horse-battery-1";
let ref = "";

test.beforeAll(() => {
  helper("seed-provider", pandit); helper("create-customer", cust); helper("create-admin", admin);
  ref = /REF=(\S+)/.exec(helper("seed-confirmed", `${pandit},${cust}`))![1];
});
test.afterAll(() => { helper("reset-settings"); helper("cleanup"); });

async function login(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email); await page.getByLabel("Password").fill(PW);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("**/account");
}
const newPage = async (browser: import("@playwright/test").Browser) => (await browser.newContext({ baseURL: "http://localhost:3100" })).newPage();

test("complete → review → public profile; admin bookings and settings", async ({ browser }) => {
  const pp = await newPage(browser), cp = await newPage(browser), ap = await newPage(browser), anon = await newPage(browser);

  // Before any review the public profile says so.
  await anon.goto("/pandits");
  await expect(anon.getByRole("link", { name: /E2E Pandit Verma/ })).toContainText("No reviews yet");

  // Customer cannot review before completion.
  await login(cp, cust);
  await cp.goto("/account/bookings");
  await cp.getByRole("link", { name: new RegExp(ref) }).click();
  await expect(cp.getByText(/Booking confirmed\. The balance is paid after the ceremony/)).toBeVisible();
  await expect(cp.getByRole("button", { name: "Submit review" })).toHaveCount(0);

  // Provider completes the ceremony.
  await login(pp, pandit);
  await pp.goto("/provider/bookings");
  await pp.getByRole("link", { name: new RegExp(ref) }).click();
  await pp.getByRole("button", { name: "Mark ceremony as completed" }).click();
  await expect(pp.getByText("Marked complete.")).toBeVisible();
  await expect(pp.getByRole("button", { name: "Mark ceremony as completed" })).toHaveCount(0);

  // Customer reviews once.
  await cp.reload();
  await cp.getByLabel("5 ★").check();
  await cp.getByLabel("Comments (optional)").fill("Calm, punctual and explained every step.");
  await cp.getByRole("button", { name: "Submit review" }).click();
  await expect(cp.getByText("Thank you for your review.")).toBeVisible();
  await expect(cp.getByRole("button", { name: "Submit review" })).toHaveCount(0);

  // Public pages show the verified review.
  await anon.goto("/pandits");
  await expect(anon.getByRole("link", { name: /E2E Pandit Verma/ })).toContainText("★ 5.0 (1 review)");
  await anon.getByRole("link", { name: /E2E Pandit Verma/ }).click();
  await expect(anon.getByText("Calm, punctual and explained every step.")).toBeVisible();
  await expect(anon.getByText(/verified booking/).first()).toBeVisible();
  await anon.goto("/pandits?city=delhi");
  await expect(anon.getByText("No verified pandits match yet")).toBeVisible(); // honest about coverage

  // Admin: bookings view and validated settings.
  await login(ap, admin);
  await ap.goto("/admin/bookings");
  await expect(ap.getByRole("link", { name: ref })).toBeVisible();
  await ap.getByRole("link", { name: ref }).click();
  await expect(ap.getByText(/Review: ★★★★★/)).toBeVisible();

  await ap.goto("/admin/settings");
  await ap.getByLabel("Platform service fee (%)").fill("60");
  await ap.getByRole("button", { name: "Save settings" }).click();
  await expect(ap.getByRole("alert").filter({ hasText: /./ }).first()).toBeVisible();
  await ap.getByLabel("Platform service fee (%)").fill("10");
  await ap.getByLabel(/I confirm these details/).check(); // no address/email yet
  await ap.getByRole("button", { name: "Save settings" }).click();
  await expect(ap.getByText(/enter the registered address and a support email/)).toBeVisible();
  await ap.getByLabel(/I confirm these details/).uncheck();
  await ap.getByLabel("Platform service fee (%)").fill("10");
  await ap.getByRole("button", { name: "Save settings" }).click();
  await expect(ap.getByText(/Settings saved/)).toBeVisible();
  await ap.reload();
  await expect(ap.getByLabel("Platform service fee (%)")).toHaveValue("10");

  // Non-admins can't open settings or the bookings console.
  await cp.goto("/admin/settings"); await expect(cp).toHaveURL(/forbidden/);
  await cp.goto("/admin/bookings"); await expect(cp).toHaveURL(/forbidden/);
});
