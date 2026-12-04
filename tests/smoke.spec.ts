// Smoke tests on the production build: every route renders, CTA links are correct, no console errors,
// missing data stays hidden, reduced motion gets no splash, and the quiz/trunk work.
import { test, expect } from "@playwright/test";

const ROUTES = [
  "/", "/stores", "/collections", "/bridal", "/discover", "/visit", "/shortlist", "/care", "/about", "/offline",
  "/stores/raichur", "/stores/adoni", "/stores/kurnool", "/stores/nandyal", "/stores/anantapur",
  "/collections/kanchipuram-pattu", "/collections/banarasi", "/collections/mysore-silk",
];

for (const route of ROUTES) {
  test(`renders ${route} without console errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    const res = await page.goto(route);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();
    await page.waitForTimeout(400);
    expect(errors).toEqual([]);
  });
}

test("prerendered HTML contains real content before JavaScript", async ({ request }) => {
  const html = await (await request.get("/stores/nandyal")).text();
  expect(html).toContain("Byrmal Street");
  expect(html).toContain('"@type":"ClothingStore"');
  expect(html).toContain("ChIJFyci-FCttTsRl51qI9nnLBc");
});

test("store CTAs: directions use place ID, phone links only where a number exists", async ({ page }) => {
  await page.goto("/stores/nandyal");
  await expect(page.locator('a[href^="https://www.google.com/maps/dir/?api=1&destination=15.4888737%2C78.4862845&destination_place_id=ChIJFyci-FCttTsRl51qI9nnLBc"]').first()).toBeVisible();
  await expect(page.locator('a[href="tel:+919440251581"]').first()).toBeVisible();
  await expect(page.locator('a[href^="https://wa.me/919440251581?text="]').first()).toBeVisible();

  await page.goto("/stores/raichur");
  // Raichur has no public phone or hours: no tel link in the main content, and the hours note instead of a table.
  await expect(page.locator('main a[href^="tel:"]')).toHaveCount(0);
  await expect(page.getByText("Hours coming soon")).toBeVisible();
});

test("reduced motion: no splash", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page.locator("#splash")).toBeHidden();
  await ctx.close();
});

test("heart saves to the trunk, and the trunk survives a reload", async ({ page }) => {
  await page.goto("/collections/banarasi");
  await page.getByRole("button", { name: "Save to my trunk" }).first().click();
  await page.goto("/shortlist");
  await expect(page.getByText(/1 saree saved/)).toBeVisible();
  await expect(page.getByRole("link", { name: /Send link/ })).toHaveAttribute("href", /^https:\/\/wa\.me\/\?text=/);
});

test("quiz gives three suggestions and a WhatsApp share", async ({ page }) => {
  await page.goto("/");
  await page.locator("#find").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: /A wedding/ }).click();
  await page.getByRole("button", { name: "Kumkum red" }).click();
  await page.getByRole("button", { name: /15,000 and above/ }).click();
  await expect(page.locator("#find li.unfold")).toHaveCount(3);
  await expect(page.getByRole("link", { name: /Share with family/ })).toHaveAttribute("href", /^https:\/\/wa\.me\/\?text=I%20found/);
});

test("store picker opens and lists all five stores", async ({ page }) => {
  await page.goto("/stores");
  await page.getByRole("button", { name: "Nearest to me" }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  for (const town of ["Raichur", "Adoni", "Kurnool", "Nandyal", "Anantapur"]) await expect(dialog.getByText(town, { exact: true })).toBeVisible();
});
