import { test, expect, type Page, type Browser } from "@playwright/test";
import { execFileSync } from "node:child_process";

const helper = (...a: string[]) => execFileSync("npx", ["tsx", "e2e/helper.mts", ...a], { encoding: "utf8" });
const run = Date.now(), admin = `e2e-sl-admin-${run}@example.test`, PW = "correct-horse-battery-1";

test.beforeAll(() => { helper("create-admin", admin); helper("seed-draft-service", "unpriced"); });
test.afterAll(() => { helper("reset-legal"); helper("reset-content"); helper("cleanup"); });

const newPage = async (b: Browser) => (await b.newContext({ baseURL: "http://localhost:3100" })).newPage();
async function login(page: Page) {
  await page.goto("/login"); await page.getByLabel("Email").fill(admin); await page.getByLabel("Password").fill(PW);
  await page.getByRole("button", { name: "Sign in" }).click(); await page.waitForURL("**/account");
}

test("staging stays out of search engines; sitemap lists only real public content", async ({ request, page }) => {
  expect(await (await request.get("/robots.txt")).text()).toMatch(/Disallow: \//);
  await page.goto("/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const sm = await (await request.get("/sitemap.xml")).text();
  expect(sm).toContain("/services/griha-pravesh");
  expect(sm).toContain("/cities/mumbai");
  expect(sm).not.toContain("/services/e2e-draft-unpriced");  // unpublished
  expect(sm).not.toMatch(/\/legal\/terms/);                   // unpublished legal template
  expect(sm).not.toContain("/admin");
});

test("security headers and sharing image", async ({ request }) => {
  const h = (await request.get("/")).headers();
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["x-frame-options"]).toBe("DENY");
  expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(h["content-security-policy-report-only"]).toContain("frame-ancestors 'none'");
  expect(h["strict-transport-security"]).toContain("max-age=");
  const og = await request.get("/og");
  expect(og.status()).toBe(200); expect(og.headers()["content-type"]).toBe("image/jpeg");
  expect((await og.body()).length).toBeGreaterThan(2000);
});

test("service page has accurate structured data and internal links", async ({ page }) => {
  await page.goto("/services/griha-pravesh");
  await expect(page.getByRole("heading", { name: "Griha Pravesh" })).toBeVisible();
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent())!);
  const types = ld["@graph"].map((x: { "@type": string }) => x["@type"]);
  expect(types).toEqual(["Service", "BreadcrumbList"]);
  expect(JSON.stringify(ld)).not.toContain("aggregateRating");   // no invented ratings
  expect(JSON.stringify(ld)).not.toContain("offers");             // no invented prices
  await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/services\/griha-pravesh$/);
  await page.goto("/cities/jaipur");
  await expect(page.locator("meta[name=description]")).toHaveAttribute("content", /added city by city/); // no coverage claim
});

test("approved images show on home, service and city pages; none are broken", async ({ page }) => {
  const ids = ["hero", "category:ganesh", "service:griha-pravesh", "city:mumbai"].map((slot) => /ID=(\S+)/.exec(helper("seed-media", `APPROVED:${slot}`))![1]);
  const [hero, cat, svc, city] = ids;
  await page.goto("/");
  await expect(page.locator(`img[src^="/media/${hero}"]`)).toHaveCount(1);
  await expect(page.locator(`img[src^="/media/${cat}"]`)).toHaveCount(1);
  await page.goto("/services/griha-pravesh");
  await expect(page.locator(`img[src^="/media/${svc}"]`)).toHaveCount(1);
  await page.goto("/cities/mumbai");
  await expect(page.locator(`img[src^="/media/${city}"]`)).toHaveCount(1);
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const broken = await page.evaluate(() => [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc));
  expect(broken, `broken images: ${broken.join(", ")}`).toEqual([]);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test("legal pages: templates can't be published until finished, reviewed and filled; footer links appear only when published", async ({ browser }) => {
  const ap = await newPage(browser), anon = await newPage(browser);
  await anon.goto("/legal/terms");
  await expect(anon.getByText("This page could not be found")).toBeVisible();             // draft: not public
  await login(ap);
  await ap.goto("/admin/legal/terms");
  await ap.getByLabel("Professionally reviewed by (name and role)").fill("Adv. Test, Counsel");
  await ap.getByRole("button", { name: "Publish" }).click();
  await expect(ap.getByText(/unfilled \[\[placeholder\]\]/)).toBeVisible();                // blocked: placeholders
  await ap.goto("/admin/legal/terms");
  await ap.getByLabel("Content").fill("## Scope\nThis is finished, reviewed text for the test.\n\n- Item one\n- Item two");
  await ap.getByLabel("Professionally reviewed by (name and role)").fill("");
  await ap.getByRole("button", { name: "Publish" }).click();
  await expect(ap.getByText(/who professionally reviewed/)).toBeVisible();                  // blocked: no reviewer
  await ap.goto("/admin/legal/terms");
  await ap.getByLabel("Professionally reviewed by (name and role)").fill("Adv. Test, Counsel");
  await ap.getByRole("button", { name: "Publish" }).click();
  await expect(ap.getByText("Published.")).toBeVisible();
  await anon.goto("/legal/terms");
  await expect(anon.getByRole("heading", { name: "Scope" })).toBeVisible();
  await expect(anon.getByText("Item two")).toBeVisible();
  await expect(anon.getByRole("navigation", { name: "Legal" }).getByRole("link", { name: "Terms of Service" })).toBeVisible();
  expect(await (await anon.request.get("/sitemap.xml")).text()).toContain("/legal/terms");
  // a script in the body is rendered as text, never executed or injected
  await ap.goto("/admin/legal/terms");
  await ap.getByLabel("Content").fill("## Safe\n<script>window.__pwned=1</script> text here for length");
  await ap.getByRole("button", { name: "Publish" }).click();
  await expect(ap.getByText("Published.")).toBeVisible(); // wait for the save before reading as the public
  await anon.goto("/legal/terms");
  expect(await anon.evaluate(() => (window as unknown as { __pwned?: number }).__pwned)).toBeUndefined();
  await expect(anon.getByText("<script>window.__pwned=1</script>", { exact: false })).toBeVisible();
});
