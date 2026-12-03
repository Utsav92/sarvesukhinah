import { expect, type Page } from "@playwright/test";
/** State / region, then City, from the booking dropdowns (choosing the city reloads the page for that place). */
export async function pickCity(p: Page, state: string, city: string, stateLabel = "State") {
  await p.getByLabel(stateLabel, { exact: true }).selectOption(state);
  const c = p.getByLabel("City", { exact: true });
  await expect(c).toBeEnabled();
  await c.selectOption({ label: city });
  await p.waitForURL(/city=/);
}
/** Admin approves a NEW request (priced here) found by some text in its card, e.g. the venue. */
export async function adminApproveNew(ap: Page, text: string, amount: string) {
  await ap.goto("/admin/requests");
  const li = ap.locator("li", { hasText: text });
  await li.getByLabel(/Amount to charge/).fill(amount);
  await li.getByRole("button", { name: "Approve and allow payment" }).click();
  await expect(ap.getByText(/Approved\. The customer has been told they can pay now/)).toBeVisible();
}
/** Admin approves a booking a pandit has already quoted. */
export async function adminApproveQuoted(ap: Page, text: string) {
  await ap.goto("/admin/requests");
  await ap.locator("li", { hasText: text }).getByRole("button", { name: "Approve and allow payment" }).click();
  await expect(ap.getByText(/Approved\. The customer has been told they can pay/)).toBeVisible();
}

/** Fill the Day / Month / Year / Time controls from "YYYY-MM-DDTHH:mm". */
export async function fillWhen(p: Page, iso: string, id = "when") {
  const [date, time] = iso.split("T"); const [y, m, d] = date.split("-");
  await p.locator(`#${id}-day`).selectOption(String(Number(d)));
  await p.locator(`#${id}-month`).selectOption(String(Number(m)));
  await p.locator(`#${id}-year`).selectOption(y);
  await p.locator(`#${id}-time`).fill(time);
}
/** Fill the structured address (flat, street, PIN; the other fields are optional). `street` may hold any text, e.g. "Andheri West, Mumbai". */
export async function fillAddress(p: Page, street: string, prefix = "a_", pin = "400001") {
  await p.locator(`#${prefix}flat`).fill("12");
  await p.locator(`#${prefix}building`).fill("Sunrise Apartments");
  await p.locator(`#${prefix}street`).fill(street);
  await p.locator(`#${prefix}pin`).fill(pin);
}
