import { test, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";

const helper = (...a: string[]) => execFileSync("npx", ["tsx", "e2e/helper.mts", ...a], { encoding: "utf8" });
test.beforeAll(() => { helper("seed-draft-service", "priced"); helper("seed-draft-service", "unpriced"); });
test.afterAll(() => { helper("reset-content"); });

const card = (page: import("@playwright/test").Page, title: string) => page.locator("li", { has: page.getByRole("heading", { name: title, exact: true }) }).first();

test("ceremony cards show the price beneath the image; unpublished ones have no link", async ({ page }) => {
  await page.goto("/services?category=ganesh");
  const draft = card(page, "E2E Draft Priced");
  await expect(draft).toContainText("₹2,100–₹5,000");
  await expect(draft).toContainText("Details coming soon");
  await expect(draft).toContainText("Final amount confirmed in your pandit’s quote");
  await expect(draft.getByRole("link")).toHaveCount(0);                       // detail page isn't open yet

  const published = card(page, "Ganesh Puja");
  await expect(published.getByRole("link")).toHaveCount(1);
  await expect(published).toContainText("Samagri:");
  await expect(published).toContainText("₹500–₹2,000");

  await expect(page.getByRole("heading", { name: "E2E Draft Unpriced", exact: true })).toHaveCount(0); // unpublished and unpriced => not listed
  const aiDraft = card(page, "Ganesh Chaturthi Puja");                       // published with an AI-written description
  await expect(aiDraft.getByRole("link")).toHaveCount(1);
  await expect(aiDraft).not.toContainText("Details coming soon");
});

test("price sits below the image inside each card", async ({ page }) => {
  await page.goto("/services?category=house");
  const c = card(page, "Bhoomi Pujan");
  await expect(c).toContainText("₹2,100–₹6,000");
  const img = c.locator("img").first();
  if (await img.count()) {                                                     // artwork exists locally, not in a fresh CI database
    const [ib, pb] = [await img.boundingBox(), await c.getByText("Final amount confirmed").boundingBox()];
    expect(pb!.y).toBeGreaterThan(ib!.y + ib!.height - 1);
  }
});

test("variants, units and open-ended ranges are shown faithfully", async ({ page }) => {
  await page.goto("/services?category=business");
  await expect(card(page, "Vehicle Puja")).toContainText("Car: ₹501–₹2,100");
  await expect(card(page, "Vehicle Puja")).toContainText("Bike: ₹501–₹1,500");
  await page.goto("/services?category=shiva");
  await expect(card(page, "Ati Rudra Mahayajna")).toContainText("₹1,00,000–₹5,00,000+");
  await expect(card(page, "Solah Somvar Puja")).toContainText("per session");
});

test("detail page separates pandit fee from samagri and says the pandit confirms the final amount", async ({ page }) => {
  await page.goto("/services/griha-pravesh");
  await expect(page.getByText("Simple: ₹3,500–₹8,000")).toBeVisible();
  await expect(page.getByText("With Havan and Shanti: ₹8,000–₹20,000")).toBeVisible();
  await expect(page.getByText("Samagri: ₹1,500–₹5,000")).toBeVisible();
  await expect(page.getByText(/pandit confirms the final amount/)).toBeVisible();
  await expect(page.getByText(/neither includes travel/)).toBeVisible();
  await page.goto("/services/vehicle-puja");
  await expect(page.getByText("Car: ₹501–₹2,100")).toBeVisible();
});

test("an unpublished ceremony has no detail page, even though it is priced", async ({ page }) => {
  await page.goto("/services/e2e-draft-priced");
  await expect(page.getByText("This page could not be found")).toBeVisible();
  await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached(); // staging-wide tag and/or Next's not-found tag
});

test("home category cards count listed ceremonies", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText(/\d+ ceremonies · view all/).first()).toBeVisible();
});
