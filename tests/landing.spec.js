import { test, expect } from "@playwright/test";
test("primary CTA enters an honest, functional synthetic review", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Stillform/);
  await page
    .getByRole("link", { name: "Try the workspace", exact: true })
    .first()
    .click();
  await expect(
    page.getByRole("heading", {
      name: "A little clarity. Before you approve.",
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Load synthetic sample" }).click();
  await expect(page.getByLabel("Invoice number")).toHaveValue("DEMO-1042");
  await expect(
    page.getByRole("status").filter({ hasText: "Synthetic sample loaded" }),
  ).toBeVisible();
  await page.getByLabel("Invoice number").fill("");
  await page.getByRole("button", { name: "Mark reviewed" }).click();
  await expect(page.getByText("Enter an invoice number.")).toBeVisible();
  await page.getByLabel("Invoice number").fill("DEMO-1042");
  await page.locator("#acknowledge").check();
  await page.getByRole("button", { name: "Mark reviewed" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Reviewed locally" }),
  ).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export review JSON" }).click();
  expect((await download).suggestedFilename()).toBe("stillform-review.json");
  await page.getByRole("button", { name: "Reset workspace" }).click();
  await expect(page.getByLabel("Invoice number")).toHaveValue("");
});
