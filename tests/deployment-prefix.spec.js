import { test, expect } from "@playwright/test";
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";

// Serve the unmodified production build ONLY under a project prefix.
// A root asset request must fail, exactly as on project-based static hosting.
let server, base;
const root = resolve("dist");
const prefix = "/stillform/";
const types = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".json": "application/json",
};
test.beforeAll(async () => {
  server = createServer(async (req, res) => {
    const pathname = new URL(req.url, "http://localhost").pathname;
    if (pathname === "/stillform") {
      res.writeHead(308, { Location: prefix }).end();
      return;
    }
    if (!pathname.startsWith(prefix)) {
      res.writeHead(404).end("Outside project prefix");
      return;
    }
    try {
      const relative =
        decodeURIComponent(pathname.slice(prefix.length)) || "index.html";
      const file = resolve(root, relative);
      if (!file.startsWith(root + sep)) {
        res.writeHead(403).end();
        return;
      }
      res
        .writeHead(200, {
          "Content-Type": types[extname(file)] || "application/octet-stream",
        })
        .end(await readFile(file));
    } catch {
      res.writeHead(404).end("Not found");
    }
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${server.address().port}${prefix}`;
});
test.afterAll(async () => {
  if (server) await new Promise((r) => server.close(r));
});

for (const width of [375, 1440])
  test(`production project-prefix workflow at ${width}px`, async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors = [],
      responses = [],
      requests = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("response", (r) => {
      responses.push({ url: r.url(), status: r.status() });
    });
    page.on("request", (r) => requests.push(r.url()));
    await page.goto(base);
    await expect(page).toHaveTitle(/Stillform/);
    // An HTML 200 is not enough: check actual resolved entry URLs and rendered styling.
    await expect(page.locator("link[rel=stylesheet]")).toHaveJSProperty(
      "href",
      base + "styles.css",
    );
    await expect(page.locator("script[type=module]")).toHaveJSProperty(
      "src",
      base + "app.js",
    );
    await expect(page.locator("link[rel=icon]")).toHaveJSProperty(
      "href",
      base + "favicon.svg",
    );
    await expect(page.locator("h1")).toHaveCSS("font-weight", "500");
    for (const name of ["styles.css", "app.js", "sample.js"])
      expect(responses).toContainEqual({ url: base + name, status: 200 });
    for (const name of ["favicon.svg", "fixtures/invoice.json"]) {
      const response = await request.get(base + name);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toBe(types[extname(name)]);
    }
    const fixture = await (
      await request.get(base + "fixtures/invoice.json")
    ).json();
    expect(fixture.synthetic).toBe(true);
    // All fragment links must remain inside the same mounted page.
    for (const href of await page
      .locator('a[href^="#"]')
      .evaluateAll((links) => links.map((a) => a.href)))
      expect(href.startsWith(base + "#")).toBe(true);
    await page
      .getByRole("link", { name: "Try the workspace", exact: true })
      .first()
      .click();
    expect(page.url()).toBe(base + "#workspace");
    await page.getByRole("button", { name: "Load synthetic sample" }).click();
    await expect(page.getByLabel("Invoice number")).toHaveValue(
      fixture.invoice_number,
    );
    await expect(page.getByLabel("Supplier")).toHaveValue(fixture.supplier);
    await expect(page.getByLabel("Total (USD)")).toHaveValue(
      fixture.total.toFixed(2),
    );
    await page.locator("#acknowledge").check();
    await page
      .getByRole("button", { name: "Mark reviewed", exact: true })
      .click();
    const pending = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export review JSON" }).click();
    const download = await pending;
    expect(download.suggestedFilename()).toBe("stillform-review.json");
    expect(
      JSON.parse(await readFile(await download.path(), "utf8")),
    ).toMatchObject({
      synthetic: true,
      invoice_number: fixture.invoice_number,
      total: fixture.total,
      status: "reviewed",
      missing_terms_acknowledged: true,
    });
    await page.getByLabel("Invoice number").fill("PREFIX-EDIT");
    await expect(
      page.getByRole("button", { name: "Export review JSON" }),
    ).toBeDisabled();
    await page.getByLabel("Your name").fill("Prefix Reviewer");
    await page.getByLabel("Email address").fill("reviewer@example.com");
    await page
      .getByLabel("What do you need?")
      .fill("Synthetic prefix workflow verification.");
    const draftPending = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download enquiry draft" }).click();
    const draft = await draftPending;
    expect(draft.suggestedFilename()).toBe("stillform-enquiry.txt");
    expect(await readFile(await draft.path(), "utf8")).toContain(
      "Synthetic prefix workflow verification.",
    );
    await expect(page.locator("#contact-status")).toContainText(
      "Nothing was sent",
    );
    await page.reload();
    await expect(page.getByLabel("Invoice number")).toHaveValue("");
    await page.goto(base + "index.html");
    await page.getByRole("button", { name: "Load synthetic sample" }).click();
    await expect(page.getByLabel("Invoice number")).toHaveValue(
      fixture.invoice_number,
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(responses.filter((r) => r.status >= 400)).toEqual([]);
    expect(errors).toEqual([]);
    expect(requests.every((url) => url.startsWith(base))).toBe(true);
    await mkdir(".private", { recursive: true });
    await page.screenshot({
      path: `.private/deploy-prefix-${width}.png`,
      fullPage: true,
    });
  });
