import { test, expect, type Page } from "@playwright/test";
import sharp from "sharp";

const sample = "public/study.png";
const image = (page: Page) => page.getByRole("img", { name: "Selected room" });
const picker = (page: Page) => page.getByLabel("Image file");
const scan = (page: Page) =>
  page.getByRole("button", { name: "Scan photo", exact: true });
const result = (label: string) => ({
  items: [{ label, kind: "desk", box: { x: 0.1, y: 0.1, w: 0.7, h: 0.5 } }],
});
async function chooseSample(page: Page) {
  await page.goto("/room/scan");
  await picker(page).setInputFiles(sample);
  await expect(image(page)).toBeVisible();
  return (await image(page).getAttribute("src"))!;
}
async function preview(page: Page) {
  const data = await image(page).evaluate(async (el: HTMLImageElement) => {
    const bytes = await (await fetch(el.src)).arrayBuffer();
    return Array.from(new Uint8Array(bytes));
  });
  return Buffer.from(data);
}
async function released(page: Page, url: string) {
  await expect
    .poll(() =>
      page.evaluate(
        (src) =>
          fetch(src).then(
            () => false,
            () => true,
          ),
        url,
      ),
    )
    .toBe(true);
}

for (const [kind, message] of [
  ["corrupt", "Cannot read this photo"],
  ["unsupported", "Choose a JPEG, PNG or WebP"],
  ["oversized", "Choose a photo under 15 MB"],
]) {
  test(
    kind + " replacement cannot send the previous JPEG",
    async ({ page }) => {
      const uploads: Buffer[] = [];
      await page.route("**/api/scan", async (route) => {
        uploads.push(route.request().postDataBuffer()!);
        await route.fulfill({ json: result("Stale desk") });
      });
      const url = await chooseSample(page);
      const previous = await preview(page);
      await picker(page).setInputFiles({
        name: kind === "unsupported" ? "test.heic" : "test.jpg",
        mimeType: kind === "unsupported" ? "image/heic" : "image/jpeg",
        buffer:
          kind === "oversized"
            ? Buffer.alloc(15 * 1024 * 1024 + 1)
            : Buffer.from("bad file"),
      });
      await expect(page.locator("p[role=alert]")).toContainText(message);
      expect(uploads.length).toBe(0);
      if (await scan(page).isVisible()) {
        await scan(page).click();
        await expect(page.getByText("Review items")).toBeVisible();
      }
      expect(uploads.some((body) => body.includes(previous))).toBe(false);
      expect(uploads.length).toBe(0);
      await expect(scan(page)).toHaveCount(0);
      await expect(image(page)).toHaveCount(0);
      await released(page, url);
      await page.getByRole("button", { name: "Add manually" }).click();
      await expect(page.getByLabel("Item name")).toBeEditable();
    },
  );
}

test("cancelled chooser keeps the preview until an explicit scan", async ({
  page,
}) => {
  const uploads: Buffer[] = [];
  await page.route("**/api/scan", async (route) => {
    uploads.push(route.request().postDataBuffer()!);
    await route.fulfill({ json: result("Ready desk") });
  });
  const url = await chooseSample(page);
  const bytes = await preview(page);
  await picker(page).setInputFiles([]);
  await expect(image(page)).toHaveAttribute("src", url);
  expect(uploads.length).toBe(0);
  await scan(page).focus();
  await expect(scan(page)).toBeFocused();
  await scan(page).press("Enter");
  await expect(page.getByLabel("Include Ready desk")).toBeChecked();
  expect(uploads.length).toBe(1);
  expect(uploads[0].includes(bytes)).toBe(true);
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Retake photo" }).click();
  await released(page, url);
  await expect(page.getByLabel("Include Ready desk")).toHaveCount(0);
  await expect(scan(page)).toHaveCount(0);
});

test("rapid A to B to C retakes ignore a late B decode and submit exactly C", async ({
  page,
}) => {
  const uploads: Buffer[] = [];
  await page.route("**/api/scan", async (route) => {
    uploads.push(route.request().postDataBuffer()!);
    await route.fulfill({ json: result("Newest desk") });
  });
  const url = await chooseSample(page);
  const first = await preview(page);
  // Hold B's actual decode until the smaller C preview has been shown.
  await page.evaluate(() => {
    const decode = window.createImageBitmap.bind(window);
    const gate = new Promise<void>((resolve) =>
      window.addEventListener("decode-b", () => resolve(), { once: true }),
    );
    window.createImageBitmap = async (
      source: ImageBitmapSource,
      opts?: ImageBitmapOptions,
    ) => {
      if (source instanceof File && source.name === "b.png") {
        await gate;
        const bitmap = await decode(source, opts);
        const close = bitmap.close.bind(bitmap);
        bitmap.close = () => {
          close();
          document.body.dataset.closed = "yes";
        };
        return bitmap;
      }
      return decode(source, opts);
    };
  });
  await picker(page).setInputFiles({
    name: "b.png",
    mimeType: "image/png",
    buffer: await sharp(sample).resize(240).png().toBuffer(),
  });
  await expect(page.getByText(/Preparing photo/)).toBeVisible();
  await picker(page).setInputFiles({
    name: "c.png",
    mimeType: "image/png",
    buffer: await sharp(sample).resize(320).png().toBuffer(),
  });
  await expect(image(page)).toHaveJSProperty("naturalWidth", 320);
  await released(page, url);
  const latest = await preview(page);
  await page.evaluate(() => window.dispatchEvent(new Event("decode-b")));
  await expect(page.locator("body")).toHaveAttribute("data-closed", "yes");
  await expect(image(page)).toHaveJSProperty("naturalWidth", 320);
  expect(uploads.length).toBe(0);
  await scan(page).click();
  await expect(page.getByLabel("Include Newest desk")).toBeChecked();
  expect(uploads.length).toBe(1);
  expect(uploads[0].includes(first)).toBe(false);
  expect(uploads[0].includes(latest)).toBe(true);
});

for (const action of ["cancel", "navigate", "replace"]) {
  test("ignore a late response after " + action, async ({ page }) => {
    // A delayed response that ignores abort tests both cancellation and generation checks.
    await page.route("**/api/scan", (r) => r.abort());
    const url = await chooseSample(page);
    await page.evaluate(() => {
      const original = window.fetch.bind(window);
      let calls = 0;
      window.fetch = async (input, init) => {
        if (input !== "/api/scan") return original(input, init);
        const id = ++calls;
        document.body.dataset.calls = String(calls);
        if (id === 1) {
          init?.signal?.addEventListener("abort", () => {
            document.body.dataset.aborted = "yes";
          });
          await new Promise<void>((resolve) =>
            window.addEventListener("late", () => resolve(), { once: true }),
          );
          document.body.dataset.returned = "yes";
        }
        return Response.json({
          items: [
            { label: id === 1 ? "Old desk" : "Current desk", kind: "desk" },
          ],
        });
      };
    });
    await scan(page).click();
    await expect(page.locator("body")).toHaveAttribute("data-calls", "1");
    if (action === "navigate") {
      await page
        .getByRole("button", { name: "My room", exact: true })
        .first()
        .click();
      await expect(
        page.getByRole("heading", { name: "My room" }),
      ).toBeVisible();
    } else {
      if (action === "cancel")
        await page.getByRole("button", { name: /Cancel/ }).click();
      await picker(page).setInputFiles(sample);
      await expect(image(page)).not.toHaveAttribute("src", url);
      await scan(page).click();
      await expect(page.getByLabel("Include Current desk")).toBeChecked();
    }
    await released(page, url);
    await expect(page.locator("body")).toHaveAttribute("data-aborted", "yes");
    await page.evaluate(() => window.dispatchEvent(new Event("late")));
    await expect(page.locator("body")).toHaveAttribute("data-returned", "yes");
    await expect(page.getByLabel("Include Old desk")).toHaveCount(0);
    if (action !== "navigate")
      await expect(page.getByLabel("Include Current desk")).toBeChecked();
  });
}
