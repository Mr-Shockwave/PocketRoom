import { test, expect, type Page } from "@playwright/test";
import type { Workspace } from "../lib/domain";

const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true }).first();
async function stored(p: Page) {
  return p.evaluate(
    () =>
      new Promise<Workspace | undefined>((resolve, reject) => {
        const open = indexedDB.open("pocketroom");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const req = db
            .transaction("storage")
            .objectStore("storage")
            .get("workspace");
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
          db.close();
        };
      }),
  );
}
async function room(page: Page) {
  await page.goto("/room");
  await expect(button(page, "Desk")).toBeVisible();
}
async function width(page: Page, value: string) {
  await button(page, "Desk").click();
  await page.getByLabel("Item width").fill(value);
  await button(page, "Save item").click();
  await expect(
    page.getByText(value + " × 60 cm", { exact: false }),
  ).toBeVisible();
}
async function plan(page: Page, name: string, temporary = false) {
  await button(page, "Copy my room").click();
  await button(page, "Preview my new room").click();
  await button(page, "Save a copy").click();
  if (temporary) {
    await expect(page.getByRole("dialog")).toContainText("Session only");
    await expect(page.getByText(/Saved privately/)).toHaveCount(0);
  }
  await page.getByLabel("Plan name").fill(name);
  await button(page, "Save plan").click();
  await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
  if (!temporary) await expect(page.getByText("Plan saved")).toBeVisible();
  else await expect(page.getByText("Plan saved")).toHaveCount(0);
}
async function settingsAction(page: Page, name: string) {
  await button(page, "Room settings").click();
  page.once("dialog", (d) => d.accept());
  await button(page, name).click();
}
test("a failed first read never overwrites Survivor, even after later edits", async ({
  page,
}) => {
  await room(page);
  await plan(page, "Survivor");
  const before = await stored(page);
  expect(before?.plans[0].name).toBe("Survivor");
  await page.addInitScript(() => {
    if (sessionStorage.getItem("readFailed")) return;
    const get = IDBObjectStore.prototype.get;
    IDBObjectStore.prototype.get = function (key) {
      if (this.name === "storage" && key === "workspace") {
        IDBObjectStore.prototype.get = get;
        sessionStorage.setItem("readFailed", "yes");
        throw new DOMException("Temporary failure", "UnknownError");
      }
      return get.call(this, key);
    };
  });
  await room(page);
  await expect(page.locator("p[role=alert]")).toContainText("Session only");
  expect(await stored(page)).toEqual(before);
  await width(page, "135");
  await button(page, "Room settings").click();
  await button(page, "Close").click();
  expect(await stored(page)).toEqual(before);
  await expect(page.getByText("Inventory updated")).toHaveCount(0);
  await plan(page, "Temporary", true);
  await settingsAction(page, "Reset example room");
  await settingsAction(page, "Clear this session");
  await expect(button(page, "Create a room")).toBeVisible();
  expect(await stored(page)).toEqual(before);
  await page.reload();
  await expect(page.locator("p[role=alert]")).toHaveCount(0);
  await button(page, "Saved").click();
  await expect(page.getByRole("heading", { name: "Survivor" })).toBeVisible();
  await button(page, "Open plan").click();
  await expect(page.getByText("Desk is 30 cm too wide.")).toBeVisible();
});

test("a blocked database still allows a session plan without claiming it was saved", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "indexedDB", {
      get() {
        throw Error("Blocked");
      },
    }),
  );
  await room(page);
  await width(page, "135");
  await plan(page, "Working locally", true);
  await button(page, "Open plan").click();
  await expect(page.getByText("Desk is 45 cm too wide.")).toBeVisible();
});

test("a failed commit after put success stops further writes", async ({
  page,
}) => {
  await room(page);
  await plan(page, "Survivor");
  const before = await stored(page);
  await button(page, "My room").click();
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, key) {
      IDBObjectStore.prototype.put = put;
      const req = put.call(this, value, key);
      req.addEventListener("success", () => this.transaction.abort());
      return req;
    };
  });
  await width(page, "135");
  await expect(page.locator("p[role=alert]")).toContainText("Session only");
  await expect(page.getByText("Inventory updated")).toHaveCount(0);
  await width(page, "140");
  await plan(page, "Unsaved", true);
  expect(await stored(page)).toEqual(before);
});

test("quota failure stops the queued room switch and later writes", async ({
  page,
}) => {
  await room(page);
  await settingsAction(page, "Clear local data");
  await expect.poll(async () => (await stored(page))?.rooms).toEqual([]);
  const before = await stored(page);
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, key) {
      const attempts = Number(sessionStorage.getItem("puts")) + 1;
      sessionStorage.setItem("puts", String(attempts));
      if (attempts === 1)
        throw new DOMException("Storage full", "QuotaExceededError");
      return put.call(this, value, key);
    };
  });
  await button(page, "Create a room").click();
  // Adding the missing example immediately queues both creation and selection.
  await button(page, "Open example room").click();
  await expect(page.locator("p[role=alert]")).toContainText("Session only");
  await width(page, "135");
  await button(page, "Room settings").click();
  await button(page, "Close").click();
  expect(await page.evaluate(() => sessionStorage.getItem("puts"))).toBe("1");
  expect(await stored(page)).toEqual(before);
});

test("first use and consecutive edits persist in order", async ({ page }) => {
  await room(page);
  expect(await stored(page)).toBeUndefined();
  await width(page, "125");
  await expect(page.getByText("Inventory updated")).toBeVisible();
  await width(page, "135");
  await plan(page, "Kept");
  const saved = await stored(page);
  expect(saved?.revision).toBe(3);
  expect(saved?.plans[0].items[0].widthCm).toBe(135);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Kept" })).toBeVisible();
});

for (const initialized of [false, true]) {
  test(
    "stale edit preserves Keep me on " +
      (initialized ? "an existing workspace" : "first write"),
    async ({ page, context }) => {
      await room(page);
      if (initialized) {
        await width(page, "125");
        await expect(page.getByText("Inventory updated")).toBeVisible();
      }
      const stale = await context.newPage();
      await room(stale);
      await plan(page, "Keep me");
      const before = await stored(page);
      expect(before?.plans[0].name).toBe("Keep me");
      await width(stale, "135");
      await expect(
        stale.locator("p[role=alert]").or(stale.getByText("Inventory updated")),
      ).toBeVisible();
      expect(await stored(page)).toEqual(before);
      await expect(stale.locator("p[role=alert]")).toContainText("another tab");
      await expect(stale.getByText("Inventory updated")).toHaveCount(0);
      await plan(stale, "Local only", true);
      expect(await stored(page)).toEqual(before);
      await page.reload();
      await button(page, "Open plan").click();
      await expect(
        page.getByText(
          initialized ? "Desk is 35 cm too wide." : "Desk is 30 cm too wide.",
        ),
      ).toBeVisible();
      await button(page, "Desk, Missing").click();
      await expect(page.getByLabel("Desk width")).toHaveValue(
        initialized ? "125" : "120",
      );
      await page.getByLabel("Desk width").fill("111");
      await button(page, "Apply changes").click();
      expect(await stored(page)).toEqual(before);
    },
  );
}

test("simultaneous first edits have one winner and one visible conflict", async ({
  page,
  context,
}) => {
  const other = await context.newPage();
  await Promise.all([room(page), room(other)]);
  await Promise.all([width(page, "135"), width(other, "140")]);
  await Promise.all(
    [page, other].map((p) =>
      expect(
        p.locator("p[role=alert]").or(p.getByText("Inventory updated")),
      ).toBeVisible(),
    ),
  );
  const conflict = (await page.locator("p[role=alert]").isVisible())
    ? page
    : other;
  await expect(conflict.locator("p[role=alert]")).toContainText("another tab");
  const saved = await stored(page);
  expect(saved?.revision).toBe(1);
  expect(saved?.items[0].widthCm).toBe(conflict === page ? 140 : 135);
});

for (const action of ["Reset example room", "Clear local data"]) {
  test(
    "a stale " + action + " cannot erase the newer edit",
    async ({ page, context }) => {
      await room(page);
      await plan(page, "Keep me");
      const stale = await context.newPage();
      await room(stale);
      await button(page, "My room").click();
      await width(page, "135");
      await expect(page.getByText("Inventory updated")).toBeVisible();
      const before = await stored(page);
      await settingsAction(stale, action);
      await expect(stale.locator("p[role=alert]")).toContainText("another tab");
      expect(await stored(page)).toEqual(before);
    },
  );
  test("an older tab cannot undo " + action, async ({ page, context }) => {
    await room(page);
    await width(page, "125");
    await plan(page, "Keep me");
    const stale = await context.newPage();
    await room(stale);
    await settingsAction(page, action);
    await expect.poll(async () => (await stored(page))?.revision).toBe(3);
    const before = await stored(page);
    if (action === "Clear local data") {
      expect(before?.rooms).toEqual([]);
      expect(before?.plans).toEqual([]);
    } else {
      expect(before?.items[0].widthCm).toBe(120);
      expect(before?.plans[0].items[0].widthCm).toBe(125);
    }
    await width(stale, "135");
    await expect(stale.locator("p[role=alert]")).toContainText("another tab");
    expect(await stored(page)).toEqual(before);
  });
}
