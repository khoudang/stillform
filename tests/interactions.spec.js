import { test, expect } from "@playwright/test";
import { readFile, mkdir, writeFile } from "node:fs/promises";
test("enquiry errors announce, draft downloads locally, repeat submission stays honest", async ({
  page,
}) => {
  const outgoing = [];
  page.on("request", (r) => {
    if (!r.url().startsWith("http://127.0.0.1:4174/")) outgoing.push(r.url());
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Download enquiry draft" }).click();
  await expect(page.getByText("Enter your name.")).toBeVisible();
  await expect(page.getByLabel("Your name")).toBeFocused();
  await page.getByLabel("Your name").fill("Demo Reviewer");
  await page.getByLabel("Email address").fill("bad-email");
  await page.getByLabel("What do you need?").fill("A local review workflow.");
  await page.getByRole("button", { name: "Download enquiry draft" }).click();
  await expect(page.getByText("Enter a valid email address.")).toBeVisible();
  await page.getByLabel("Email address").fill("demo@example.com");
  for (let i = 0; i < 2; i++) {
    const pending = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download enquiry draft" }).click();
    const file = await pending;
    expect(file.suggestedFilename()).toBe("stillform-enquiry.txt");
    const text = await readFile(await file.path(), "utf8");
    expect(text).toContain("Demo Reviewer");
    expect(text).toContain("A local review workflow.");
    await expect(page.locator("#contact-status")).toContainText(
      "Nothing was sent",
    );
  }
  expect(outgoing).toEqual([]);
});
test("mobile menu supports keyboard, Escape and anchor closure", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Menu", exact: true });
  await menu.focus();
  await page.keyboard.press("Enter");
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "The workflow", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await menu.click();
  await page.getByRole("link", { name: "The details", exact: true }).click();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  expect(new URL(page.url()).hash).toBe("#details");
});
test("review requires explicit acknowledgement and invalidates stale exports", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Load synthetic sample" }).click();
  await expect(page.locator("#acknowledge")).not.toBeChecked();
  await page
    .getByRole("button", { name: "Mark reviewed", exact: true })
    .click();
  await expect(page.locator("#check-error")).toContainText("Check the missing");
  await page.locator("#acknowledge").check();
  await page.getByLabel("Total (USD)").fill("-1");
  await page
    .getByRole("button", { name: "Mark reviewed", exact: true })
    .click();
  await expect(page.locator("#amount-error")).toContainText("Enter a total");
  await page.getByLabel("Total (USD)").fill("480");
  await page
    .getByRole("button", { name: "Mark reviewed", exact: true })
    .click();
  const dl = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export review JSON" }).click();
  const data = JSON.parse(await readFile(await (await dl).path(), "utf8"));
  expect(data).toMatchObject({
    synthetic: true,
    total: 480,
    invoice_number: "DEMO-1042",
    status: "reviewed",
    payment_terms: null,
  });
  await mkdir("evidence", { recursive: true });
  await writeFile(
    "evidence/sample-review-output.json",
    JSON.stringify(data, null, 2) + "\n",
  );
  await page.getByLabel("Invoice number").fill("CHANGED");
  await expect(
    page.getByRole("button", { name: "Export review JSON" }),
  ).toBeDisabled();
  await page.reload();
  await expect(page.getByLabel("Invoice number")).toHaveValue("");
});
