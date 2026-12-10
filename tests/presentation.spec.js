import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";
for (const width of [320, 375, 768, 1440])
  test(`presentation, anchors, runtime and accessibility at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
    });
    await page.goto("/");
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("meta[name=description]")).toHaveAttribute(
      "content",
      /.{40}/,
    );
    await expect(page.locator("link[rel=icon]")).toHaveAttribute(
      "href",
      "./favicon.svg",
    );
    expect(
      await page.evaluate(
        () => getComputedStyle(document.documentElement).scrollBehavior,
      ),
    ).toBe("auto");
    const anchors = await page
      .locator('a[href^="#"]')
      .evaluateAll((links) => links.map((a) => a.hash));
    for (const anchor of anchors)
      await expect(page.locator(anchor)).toHaveCount(1);
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("link", { name: "Skip to content" }),
    ).toBeFocused();
    expect(
      await page
        .getByRole("link", { name: "Skip to content" })
        .evaluate((e) => getComputedStyle(e).outlineStyle),
    ).toBe("solid");
    await page.getByRole("button", { name: "Load synthetic sample" }).click();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(results.violations).toEqual([]);
    await page.evaluate(() => scrollTo(0, 0));
    await mkdir("evidence/screenshots", { recursive: true });
    await page.screenshot({
      path: `evidence/screenshots/landing-${width}.png`,
      fullPage: true,
    });
    await page
      .locator("#workspace")
      .screenshot({ path: `evidence/screenshots/workspace-${width}.png` });
    expect(errors).toEqual([]);
    await mkdir(".private", { recursive: true });
    await writeFile(
      `.private/a11y-${width}.json`,
      JSON.stringify(
        {
          violations: results.violations.length,
          passes: results.passes.length,
          errors,
        },
        null,
        2,
      ),
    );
  });
