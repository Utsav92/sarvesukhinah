import { test, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";

const helper = (...a: string[]) => execFileSync("npx", ["tsx", "e2e/helper.mts", ...a], { encoding: "utf8" });
const otpFor = (email: string) => /OTP=(\d{6})/.exec(helper("last-otp", email))![1];
const run = Date.now(), PW = "correct-horse-battery-1";
const email = `e2e-otp-${run}@example.test`;
test.beforeAll(() => { helper("clear-limits"); });
test.afterAll(() => { helper("cleanup"); });

test("first sign-in needs the emailed code; later sign-ins don't; logout works", async ({ page }) => {
  await page.goto("/register");
  await page.getByLabel("Full name").fill("Otp Tester"); await page.getByLabel("Email").fill(email); await page.getByLabel("Password").fill(PW);
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL(/\/login\?n=registered/);

  // password is right, but no session yet: the code page appears and a code was emailed
  await page.getByLabel("Email").fill(email); await page.getByLabel("Password").fill(PW);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(/\/login\/otp/);
  await expect(page.getByRole("heading", { name: "Enter your code" })).toBeVisible();
  await expect(page.getByText(/e2•+@example\.test/)).toBeVisible();                       // address is masked
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login/);                                                // still no session

  // wrong code is refused; the right one signs in
  await page.getByLabel("Email").fill(email); await page.getByLabel("Password").fill(PW);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(/\/login\/otp/);
  const good = otpFor(email), bad = good === "000000" ? "111111" : "000000";
  await page.getByLabel("6-digit code").fill(bad);
  await page.getByRole("button", { name: "Verify and sign in" }).click();
  await expect(page.getByText(/That code isn’t right/)).toBeVisible();
  await page.getByLabel("6-digit code").fill(good);
  await page.getByRole("button", { name: "Verify and sign in" }).click();
  await page.waitForURL("**/account");
  await expect(page.getByText(/Welcome, Otp Tester/)).toBeVisible();

  // the code works once; logging out and in again needs no code
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL("**/");
  await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
  await page.goto("/login");
  await page.getByLabel("Email").fill(email); await page.getByLabel("Password").fill(PW);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("**/account");
});

test("five wrong codes lock that code; a new one can be requested", async ({ page }) => {
  const e2 = `e2e-otp2-${run}@example.test`;
  await page.goto("/register");
  await page.getByLabel("Full name").fill("Otp Two"); await page.getByLabel("Email").fill(e2); await page.getByLabel("Password").fill(PW);
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL(/\/login\?n=registered/);
  await page.getByLabel("Email").fill(e2); await page.getByLabel("Password").fill(PW);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(/\/login\/otp/);
  const real = otpFor(e2), wrong = real === "123456" ? "654321" : "123456";
  for (let i = 0; i < 5; i++) { await page.getByLabel("6-digit code").fill(wrong); await page.getByRole("button", { name: "Verify and sign in" }).click(); await page.waitForTimeout(400); }
  await expect(page.getByText(/Too many wrong attempts/)).toBeVisible();
  await page.getByLabel("6-digit code").fill(real);                                       // even the real code no longer works
  await page.getByRole("button", { name: "Verify and sign in" }).click();
  await expect(page.getByText(/expired|Too many/)).toBeVisible();
  await page.getByRole("button", { name: /Send a new code/ }).click();
  await expect(page.getByText(/new code is on its way/)).toBeVisible();
  await page.getByLabel("6-digit code").fill(otpFor(e2));
  await page.getByRole("button", { name: "Verify and sign in" }).click();
  await page.waitForURL("**/account");
});
