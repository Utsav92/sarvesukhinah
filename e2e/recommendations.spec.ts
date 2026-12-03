import { pickCity } from "./pick.mjs";
import { test, expect } from "@playwright/test";

test("the home page and the calendar suggest pujas with reasons; a ceremony page offers favourable days that prefill the booking date", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "What suits today" })).toBeVisible();
  await expect(page.getByText(/paksha .* month · Moon in /).first()).toBeVisible();          // today's tithi, month and nakshatra

  await page.goto("/recommendations");
  await expect(page.getByRole("heading", { name: "Pujas for the day" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Key days in the next 30 days" })).toBeVisible();
  await expect(page.getByText(/no puja is promised to bring any particular result/)).toBeVisible();

  // pick a specific date: an ekadashi in the list suggests the ekadashi vrat puja
  const ek = page.locator("li", { hasText: /^.*Ekadashi/ }).locator("a").first();
  await ek.click();
  await expect(page).toHaveURL(/date=\d{4}-\d{2}-\d{2}/);
  await expect(page.getByRole("heading", { name: "Ekadashi Vrat Puja" }).first()).toBeVisible();
  await expect(page.getByText(/eleventh tithi is observed for Lord Vishnu/).first()).toBeVisible();

  await page.goto("/services/ekadashi-vrat-puja");
  await expect(page.getByRole("heading", { name: "Traditionally favourable days" })).toBeVisible();
  const href = await page.getByRole("link", { name: "Book for this day" }).first().getAttribute("href");
  const date = /date=(\d{4}-\d{2}-\d{2})/.exec(href ?? "")![1];
  await page.goto(href!);
  await pickCity(page, "Delhi", "Delhi");
  await expect(page.locator("#when-day")).toHaveValue(String(Number(date.slice(8, 10)))); await expect(page.locator("#when-month")).toHaveValue(String(Number(date.slice(5, 7)))); await expect(page.locator("#when-time")).toHaveValue("09:00");     // the chosen day carries through
});
