import { test, expect, type Page, type Browser } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { fillAddress, fillWhen, pickCity } from "./pick.mjs";

const helper = (...a: string[]) => execFileSync("npx", ["tsx", "e2e/helper.mts", ...a], { encoding: "utf8" });
const grab = (out: string, k: string) => new RegExp(`${k}=(.*)`).exec(out)?.[1]?.trim() ?? "";
const run = Date.now(), PW = "blue-River-lantern-42!";
let n = 0;
const mail = (tag: string) => `e2e-sec-${run}-${tag}${n++}@example.test`;
const day = (d: number) => new Date(Date.now() + d * 86_400_000).toISOString().slice(0, 10);

test.afterAll(() => { helper("cleanup"); });
test.beforeEach(() => { helper("clear-limits"); });

const newPage = async (b: Browser) => (await b.newContext({ baseURL: "http://localhost:3100" })).newPage();
async function register(page: Page, email: string, password = PW) {
  await page.goto("/register");
  await page.getByLabel("Full name").fill("Sec Tester"); await page.getByLabel("Email").fill(email); await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
}
const pathOf = (url: string) => { const u = new URL(url); return u.pathname + u.search; };
async function confirmEmail(page: Page, email: string) {
  const link = grab(helper("last-link", `${email},verify-email`), "LINK");
  expect(link).toContain("/verify-email?token=");
  await page.goto(pathOf(link)); await page.getByRole("button", { name: "Confirm email" }).click();
  await expect(page.getByText("Email confirmed.")).toBeVisible();
}
async function login(page: Page, email: string, password = PW, to: string | RegExp = "**/account") {
  await page.goto("/login"); await page.getByLabel("Email").fill(email); await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click(); await page.waitForURL(to);
}

test("registration: policy enforced, no account enumeration, honeypot, email must be confirmed before booking", async ({ browser, page }) => {
  const e = mail("reg");
  await register(page, e, "password123");                                        // on the common-password list
  await expect(page.getByText("That password is too common.")).toBeVisible();
  await register(page, e, "short");
  await expect(page.getByText(/at least 10 characters/i).first()).toBeVisible();
  await register(page, e, "ashasecurepass2026");                                  // contains no email/name, long enough
  await page.waitForURL(/\/login\?n=registered/);
  await expect(page.getByText(/Check your email to confirm/)).toBeVisible();
  expect(grab(helper("emails-count", `${e},verify-email`), "COUNT")).toBe("1");

  // Registering the same email again looks identical, and mails the owner a notice instead of revealing the account.
  const other = await newPage(browser);
  await register(other, e, "another-secure-pass-77");
  await other.waitForURL(/\/login\?n=registered/);
  await expect(other.getByText(/Check your email to confirm/)).toBeVisible();
  expect(grab(helper("emails-count", `${e},account-exists`), "COUNT")).toBe("1");

  // Honeypot: a bot that fills the hidden field gets a fake success and no account.
  const bot = mail("bot");
  await page.goto("/register");
  await page.getByLabel("Full name").fill("Bot"); await page.getByLabel("Email").fill(bot); await page.getByLabel("Password").fill(PW);
  await page.locator("#website").fill("http://spam.example", { force: true });
  await page.getByRole("button", { name: "Create account" }).click(); await page.waitForURL(/\/login\?n=registered/);
  expect(grab(helper("emails-count", `${bot},verify-email`), "COUNT")).toBe("0");

  // An unconfirmed account can't open a session at all: the right password only leads to the emailed-code step.
  await page.goto("/login"); await page.getByLabel("Email").fill(e); await page.getByLabel("Password").fill("ashasecurepass2026");
  await page.getByRole("button", { name: "Sign in" }).click(); await page.waitForURL(/\/login\/otp/);
  await page.goto("/account"); await expect(page).toHaveURL(/\/login/);

  // After confirming through the emailed link (single use), it works.
  await confirmEmail(page, e);
  await page.getByLabel("Email").fill(e); await page.getByLabel("Password").fill("ashasecurepass2026"); await page.getByRole("button", { name: "Sign in" }).click(); await page.waitForURL("**/account");
  await page.goto("/book/griha-pravesh"); await pickCity(page, "Maharashtra", "Mumbai");
  await fillWhen(page, `${day(10)}T10:00`);
  await fillAddress(page, "Flat 1, Bandra West, Mumbai");
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByText(/Added to your cart/)).toBeVisible();
  const link = grab(helper("last-link", `${e},verify-email`), "LINK");
  await page.goto(pathOf(link)); await page.getByRole("button", { name: "Confirm email" }).click();
  await expect(page.getByText(/invalid, already used, or has expired/)).toBeVisible();        // link can't be reused
});

test("lockout after repeated wrong passwords; the right password is then refused with the same message", async ({ page }) => {
  const e = mail("lock"); helper("create-customer", e);
  const msg = /Incorrect email or password, or the account is temporarily locked/;
  for (let i = 0; i < 5; i++) { await page.goto("/login"); await page.getByLabel("Email").fill(e); await page.getByLabel("Password").fill("wrong-password-1"); await page.getByRole("button", { name: "Sign in" }).click(); await expect(page.getByText(msg)).toBeVisible(); }
  expect(JSON.parse(grab(helper("get-user", e), "USER")).locked).toBe(true);
  await page.goto("/login"); await page.getByLabel("Email").fill(e); await page.getByLabel("Password").fill("correct-horse-battery-1"); await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText(msg)).toBeVisible();                                           // correct password, still locked, same wording
  await expect(page).toHaveURL(/\/login/);
});

test("the public Auth.js endpoint can't be used to skip lockout/2FA: a raw email+password post creates no session", async ({ page, request }) => {
  const e = mail("bypass"); helper("create-customer", e);
  const csrf = (await (await request.get("/api/auth/csrf")).json()).csrfToken;
  const r = await request.post("/api/auth/callback/credentials", { form: { csrfToken: csrf, email: e, password: "correct-horse-battery-1", ticket: "" }, maxRedirects: 0 });
  expect([200, 302, 401]).toContain(r.status());
  const session = await (await request.get("/api/auth/session")).json();
  expect(session?.user ?? null).toBeNull();                                                  // no session was created
  const forged = await request.post("/api/auth/callback/credentials", { form: { csrfToken: csrf, ticket: "forged-ticket-forged-ticket-1234" }, maxRedirects: 0 });
  expect([200, 302, 401]).toContain(forged.status());
  expect(((await (await request.get("/api/auth/session")).json())?.user ?? null)).toBeNull();
  await page.goto("/account"); await expect(page).toHaveURL(/\/login/);
});

test("password reset: same response for unknown emails, single-use link, weak password doesn't burn it, all other sessions are revoked", async ({ browser, page }) => {
  const e = mail("reset"); helper("create-customer", e);
  const stolen = await newPage(browser); await login(stolen, e, "correct-horse-battery-1");       // an existing (possibly stolen) session
  await stolen.goto("/account/security"); await expect(stolen.getByRole("heading", { name: "Account security" })).toBeVisible();

  const ask = async (addr: string) => { await page.goto("/forgot-password"); await page.getByLabel("Email").fill(addr); await page.getByRole("button", { name: "Send reset link" }).click(); await expect(page.getByText(/If an account exists for that email/)).toBeVisible(); };
  await ask(`ghost-${run}@example.test`); await ask(e);                                           // identical page both times
  expect(grab(helper("emails-count", `ghost-${run}@example.test,reset-password`), "COUNT")).toBe("0");
  expect(grab(helper("emails-count", `${e},reset-password`), "COUNT")).toBe("1");

  const link = pathOf(grab(helper("last-link", `${e},reset-password`), "LINK"));
  await page.goto(link);
  await page.getByLabel("New password", { exact: true }).fill("password123"); await page.getByLabel("Confirm new password").fill("password123");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText("That password is too common.")).toBeVisible();                     // rejected, link NOT consumed
  await page.getByLabel("New password", { exact: true }).fill("fresh-Mango-skyline-77"); await page.getByLabel("Confirm new password").fill("fresh-Mango-skyline-77");
  await page.getByRole("button", { name: "Change password" }).click(); await page.waitForURL(/\/login\?n=reset/);
  await expect(page.getByText(/Your password was changed/)).toBeVisible();

  await page.goto(link); await page.getByLabel("New password", { exact: true }).fill("another-Mango-skyline-88"); await page.getByLabel("Confirm new password").fill("another-Mango-skyline-88");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText(/invalid or has expired|already used/)).toBeVisible();              // single use

  await stolen.goto("/account"); await expect(stolen).toHaveURL(/\/login/);                       // the old session was revoked
  await login(page, e, "correct-horse-battery-1", /\/login/).catch(() => undefined);
  await login(page, e, "fresh-Mango-skyline-77");                                                 // new password works
  expect(grab(helper("emails-count", `${e},password-changed`), "COUNT")).toBe("1");               // owner was notified
});

test("two-factor: enrol with an authenticator code, receive backup codes, then sign-in needs the code", async ({ page }) => {
  const e = mail("mfa"); helper("create-customer", e);
  await login(page, e, "correct-horse-battery-1");
  await page.goto("/account/security");
  await page.getByRole("button", { name: "Set up two-factor" }).click();
  await expect(page.getByAltText(/QR code/)).toBeVisible();
  const secret = grab(helper("mfa-secret", e), "SECRET"); expect(secret).toMatch(/^[A-Z2-7]{32}$/);
  await page.getByLabel("Code", { exact: true }).fill("000000");
  await page.getByRole("button", { name: "Turn on two-factor" }).click();
  await expect(page.getByText(/didn’t match/)).toBeVisible();                                      // wrong code refused
  await page.getByLabel("Code", { exact: true }).fill(grab(helper("totp", secret), "CODE"));
  await page.getByRole("button", { name: "Turn on two-factor" }).click();
  await expect(page.getByText("Two-factor authentication is on.")).toBeVisible();
  const codes = await page.getByRole("list", { name: "Backup codes" }).locator("li").allInnerTexts(); expect(codes).toHaveLength(8);
  expect(JSON.parse(grab(helper("get-user", e), "USER")).mfa).toBe(true);

  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await page.goto("/login"); await page.getByLabel("Email").fill(e); await page.getByLabel("Password").fill("wrong-password-1"); await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByLabel("Authentication code")).toHaveCount(0);                             // a wrong password never reveals 2FA
  await page.getByLabel("Password").fill("correct-horse-battery-1"); await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByLabel("Authentication code")).toBeVisible();                              // asked ONLY after the password is right
  await page.getByLabel("Authentication code").fill("123456"); await page.getByRole("button", { name: "Verify and sign in" }).click();
  await expect(page.getByText(/That code didn’t work/)).toBeVisible();
  await page.getByLabel("Authentication code").fill(grab(helper("totp-next", secret), "CODE")); await page.getByRole("button", { name: "Verify and sign in" }).click();
  await page.waitForURL("**/account");

  // A backup code works once.
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  for (const attempt of [1, 2]) {
    await page.goto("/login"); await page.getByLabel("Email").fill(e); await page.getByLabel("Password").fill("correct-horse-battery-1"); await page.getByRole("button", { name: "Sign in" }).click();
    await page.getByLabel("Authentication code").fill(codes[0]); await page.getByRole("button", { name: "Verify and sign in" }).click();
    if (attempt === 1) { await page.waitForURL("**/account"); await page.getByRole("button", { name: "Sign out", exact: true }).click(); }
    else await expect(page.getByText(/That code didn’t work/)).toBeVisible();
  }
});

test("sign out of all devices revokes every session; recent activity is visible", async ({ browser }) => {
  const e = mail("everywhere"); helper("create-customer", e);
  const a = await newPage(browser), b = await newPage(browser);
  await login(a, e, "correct-horse-battery-1"); await login(b, e, "correct-horse-battery-1");
  await a.goto("/account/security");
  await expect(a.getByRole("heading", { name: "Recent security activity" })).toBeVisible();
  await expect(a.getByText("Signed in").first()).toBeVisible();
  await a.getByRole("button", { name: "Sign out of all devices" }).click(); await a.waitForURL(/\/login\?n=out/);
  await b.goto("/account"); await expect(b).toHaveURL(/\/login/);
  expect(JSON.parse(grab(helper("get-user", e), "USER")).sv).toBeGreaterThanOrEqual(1);
});

test("change password requires the current one, applies the policy, and signs out all devices", async ({ page }) => {
  const e = mail("chg"); helper("create-customer", e);
  await login(page, e, "correct-horse-battery-1"); await page.goto("/account/security");
  await page.getByLabel("Current password").fill("not-the-password-1"); await page.getByLabel("New password", { exact: true }).fill("brand-New-pass-phrase-9"); await page.getByLabel("Confirm new password").fill("brand-New-pass-phrase-9");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText(/Current password incorrect/)).toBeVisible();
  await page.getByLabel("Current password").fill("correct-horse-battery-1"); await page.getByLabel("New password", { exact: true }).fill("password123"); await page.getByLabel("Confirm new password").fill("password123");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText("That password is too common.")).toBeVisible();
  await page.getByLabel("Current password").fill("correct-horse-battery-1"); await page.getByLabel("New password", { exact: true }).fill("brand-New-pass-phrase-9"); await page.getByLabel("Confirm new password").fill("brand-New-pass-phrase-9");
  await page.getByRole("button", { name: "Change password" }).click(); await page.waitForURL(/\/login\?n=changed/);
  await login(page, e, "brand-New-pass-phrase-9");
});
