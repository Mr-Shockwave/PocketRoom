import { test, expect, type Page } from "@playwright/test";
const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true }).first();
async function save(page: Page, name: string) {
  await button(page, "Save a copy").click();
  await page.getByLabel("Plan name").fill(name);
  await button(page, "Save plan").click();
  await expect(page.getByText("Plan saved")).toBeVisible();
}
test("copy, resolve, undo, resize, save both variants and preserve the source", async ({
  page,
}) => {
  await page.goto("/");
  await button(page, "Copy my room").click();
  await button(page, "Preview my new room").click();
  await expect(page.getByText("Desk is 30 cm too wide.")).toBeVisible();
  await expect(page.getByText("2 of 3 needs covered")).toBeVisible();
  await button(page, "Desk, Missing").click();
  await button(page, "Provided in Beppu").click();
  await button(page, "Apply changes").click();
  await expect(page.getByText("3 of 3 needs covered")).toBeVisible();
  await button(page, "Undo").click();
  await button(page, "Desk, Missing").click();
  await button(page, "Provided in Beppu").click();
  await button(page, "Apply changes").click();
  await save(page, "Built-in");
  await button(page, "Open plan").click();
  await button(page, "Desk, Already here").click();
  await button(page, "Provided in Beppu").click();
  await page.getByLabel("Available width").fill("125");
  await button(page, "Apply changes").click();
  await expect(page.getByText("Within the entered dimensions.")).toBeVisible();
  await save(page, "Wide room");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Built-in" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Wide room" })).toBeVisible();
  await page.getByRole("button", { name: "My room", exact: true }).click();
  await expect(page.getByText(/120 × 60/)).toBeVisible();
  await page.getByLabel("Search inventory").fill("green");
  await expect(page.getByText("Green chair")).toBeVisible();
  await expect(page.getByText("Birch desk")).not.toBeVisible();
});
test("manual room with unknown desk size and no API key", async ({ page }) => {
  await page.goto("/room/scan");
  await page.getByLabel("Current city").fill("Osaka");
  await button(page, "Add manually").click();
  await page.getByLabel("Item name").fill("My work table");
  await page.getByLabel("Category").selectOption("desk");
  await button(page, "Done").click();
  await button(page, "Confirm inventory (1)").click();
  await expect(page.getByText("Inventory updated")).toBeVisible();
  await page.reload();
  await expect(page.getByText("My work table")).toBeVisible();
  await button(page, "Copy my room").click();
  await page.getByLabel("Destination city").fill("Beppu");
  await button(page, "Preview my new room").click();
  await expect(page.getByText(/Confirm desk width/)).toBeVisible();
});
test("scan review correcting a mocked response, duplicate handling and local reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 850 });
  let calls = 0;
  await page.route("**/api/scan", async (r) => {
    calls++;
    expect(r.request().postDataBuffer()?.length).toBeLessThan(1057000);
    await r.fulfill({
      json: {
        items: [
          {
            kind: "other",
            label: "Small table",
            box: { x: 0.1, y: 0.1, w: 0.5, h: 0.6 },
          },
          { kind: "chair", label: "Seat" },
          { kind: "chair", label: "Seat" },
        ],
      },
    });
  });
  await page.goto("/");
  await button(page, "Scan room").click();
  await page.getByLabel("Image file").setInputFiles("public/study.png");
  await page.getByLabel("Current city").fill("Kyoto");
  await expect(button(page, "Scan photo")).toBeVisible();
  expect(calls).toBe(0);
  await button(page, "Scan photo").click();
  await button(page, "Review Small table").click();
  await page.getByLabel("Category").selectOption("desk");
  await page.getByLabel("Item width").fill("110");
  await page.getByLabel("Item depth").fill("60");
  await page.getByLabel("Location", { exact: true }).fill("Studio window");
  await button(page, "Done").click();
  await button(page, "Confirm inventory (3)").click();
  await expect(page.getByText("Inventory updated")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Seat", { exact: true })).toHaveCount(2);
  await page.getByLabel("Search inventory").fill("window");
  await expect(page.getByText(/110 × 60/)).toBeVisible();
  await button(page, "Add photo").click();
  await page.getByLabel("Image file").setInputFiles("public/study.png");
  await button(page, "Scan photo").click();
  await expect(
    page.getByText("Same item?", { exact: false }).first(),
  ).toBeVisible();
  await page.getByLabel("Include Seat").last().uncheck();
  await button(page, "Confirm inventory (2)").click();
  await expect(page.getByText("Inventory updated")).toBeVisible();
  await expect(page.getByText("Seat", { exact: true })).toHaveCount(3);
  expect(calls).toBe(2);
});
async function rescanChair(page: Page, secondName: string) {
  await page.route("**/api/scan", (route) =>
    route.fulfill({
      json: { items: [{ kind: "chair", label: "Green chair" }] },
    }),
  );
  await page.goto("/room");
  await button(page, "Add item").click();
  await page.getByLabel("Item name").fill(secondName);
  await page.getByLabel("Category").selectOption("chair");
  await page.getByLabel("Location", { exact: true }).fill("By window");
  await button(page, "Save item").click();
  await expect(page.getByText("Inventory updated")).toBeVisible();
  await button(page, "Add photo").click();
  await page.getByLabel("Image file").setInputFiles("public/study.png");
  await button(page, "Scan photo").click();
  return page.getByLabel("Same item?");
}

test("renaming a matched chair requires a fresh inventory choice", async ({
  page,
}) => {
  const match = await rescanChair(page, "Blue chair");
  await match.selectOption("c");
  await page.getByRole("button", { name: /1\. Green chair/ }).click();
  await page.getByLabel("Item name").fill("Blue chair");
  await page.getByLabel("Item width").fill("49");
  await button(page, "Done").click();
  const confirm = button(page, "Confirm inventory (1)");
  await expect(confirm).toBeDisabled();
  await expect(match.locator("option:checked")).toHaveText("Choose an action");
  await match.selectOption({ label: "Add separately" });
  await expect(confirm).toBeEnabled();
  await match.selectOption({ label: "Update Blue chair · By window" });
  await confirm.click();
  await expect(page.getByText("Inventory updated")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Blue chair", { exact: true })).toHaveCount(1);
  await expect(
    page.getByRole("button", { name: /Blue chair By window · Width 49 cm/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Green chair By window", exact: true }),
  ).toBeVisible();
});

test("same-location chair matches show their selected ID outside the closed picker", async ({
  page,
}) => {
  if ((page.viewportSize()?.width ?? 0) < 768)
    await page.setViewportSize({ width: 360, height: 760 });
  const match = await rescanChair(page, "Green chair");
  const row = page.getByRole("button", { name: /1\. Green chair/ });
  await match.selectOption("c");
  await expect(row).toContainText("By window · #c");
  await match.selectOption({ index: 2 });
  const suffix = "#" + (await match.inputValue()).slice(-4);
  await expect(row).toContainText("By window · " + suffix);
  expect(await row.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await row.click();
  await page.getByLabel("Item width").fill("47");
  await button(page, "Done").click();
  await expect(row).toContainText(suffix);
  await button(page, "Confirm inventory (1)").click();
  await expect(page.getByText("Inventory updated")).toBeVisible();
  await page.reload();
  await expect(page.getByText("By window · #c", { exact: true })).toBeVisible();
  await expect(
    page.getByText("By window · " + suffix + " · Width 47 cm · Depth unknown"),
  ).toBeVisible();
});

test("editing a rescan updates only the chosen chair among similar items", async ({
  page,
}) => {
  await page.route("**/api/scan", (route) =>
    route.fulfill({
      json: { items: [{ kind: "chair", label: "Green chair" }] },
    }),
  );
  await page.goto("/");
  await button(page, "Add item").click();
  await page.getByLabel("Item name").fill("Green chair");
  await page.getByLabel("Category").selectOption("chair");
  await page.getByLabel("Location", { exact: true }).fill("By door");
  await page.getByLabel("Item width").fill("45");
  await page.getByLabel("Item depth").fill("50");
  await button(page, "Save item").click();
  await expect(page.getByText("Inventory updated")).toBeVisible();

  await button(page, "Add photo").click();
  await page.getByLabel("Image file").setInputFiles("public/study.png");
  await button(page, "Scan photo").click();
  const match = page.getByLabel("Same item?");
  await match.selectOption({ label: "Update Green chair · By door" });
  await page.getByRole("button", { name: /1\. Green chair/ }).click();
  await page.getByLabel("Location", { exact: true }).fill("By bookshelf");
  await page.getByLabel("Item width").fill("48");
  await button(page, "Done").click();
  await expect(match.locator("option:checked")).toHaveText(
    "Update Green chair · By door",
  );
  await button(page, "Confirm inventory (1)").click();
  await expect(page.getByText("Inventory updated")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Green chair", { exact: true })).toHaveCount(2);
  await expect(page.getByText("By bookshelf · 48 × 50 cm")).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Green chair By window/ }),
  ).toBeVisible();

  await button(page, "Copy my room").click();
  await button(page, "Study corner · 3 needs").click();
  const chair = page.getByLabel("From my room").nth(1);
  await expect(chair).toHaveValue("");
  await chair.selectOption({ label: "Green chair · By bookshelf" });
  await button(page, "Must bring Chair").click();
  await button(page, "Preview my new room").click();
  await expect(page.getByText("1 of 3 needs covered")).toBeVisible();
  await button(page, "Chair, Conflict").click();
  await button(page, "Provided in Beppu").click();
  await button(page, "Apply changes").click();
  await expect(button(page, "Chair, From home")).toBeVisible();
  await expect(page.getByText("2 of 3 needs covered")).toBeVisible();
});

test("no credential path and invalid file detection", async ({ page }) => {
  await page.goto("/room/scan");
  await page.getByLabel("Image file").setInputFiles({
    name: "no.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from("invalid"),
  });
  await expect(page.locator("p[role=alert]")).toContainText("Cannot read");
  await page.getByLabel("Image file").setInputFiles("public/study.png");
  await button(page, "Scan photo").click();
  await expect(page.locator("p[role=alert]")).toContainText("not configured", {
    timeout: 10000,
  });
  await button(page, "Add manually").click();
  await expect(page.getByLabel("Item name")).toBeVisible();
});
test("mobile width and blocked database preserve a working session", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.addInitScript(() =>
    Object.defineProperty(window, "indexedDB", {
      get() {
        throw Error("Unavailable");
      },
    }),
  );
  await page.goto("/");
  await expect(page.locator("p[role=alert]")).toContainText("Session only");
  await button(page, "Copy my room").click();
  await button(page, "Preview my new room").click();
  await expect(page.getByText("2 of 3 needs covered")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
});

test("reset leaves a moved example item and user-created records intact", async ({
  page,
}) => {
  await page.goto("/room/scan");
  await page.getByLabel("Current city").fill("Kyoto");
  await button(page, "Add manually").click();
  await page.getByLabel("Item name").fill("Tea set");
  await button(page, "Done").click();
  await button(page, "Confirm inventory (1)").click();
  await expect(page.getByText("Inventory updated")).toBeVisible();
  await button(page, "Kyoto").click();
  await button(page, "Study corner · Seoul").click();
  await button(page, "Chair").click();
  await page.getByLabel("Item name").fill("Moving chair");
  await page
    .getByRole("combobox", { name: "Room", exact: true })
    .selectOption({ label: "My room · Kyoto" });
  await button(page, "Save item").click();
  await expect(page.getByText("Green chair")).toHaveCount(0);
  await button(page, "Room settings").click();
  page.once("dialog", (d) => d.accept());
  await button(page, "Reset example room").click();
  await expect(page.getByText("Green chair")).toBeVisible();
  await button(page, "Seoul, South Korea").click();
  await button(page, "My room · Kyoto").click();
  await expect(page.getByText("Moving chair")).toBeVisible();
  await expect(page.getByText("Tea set")).toBeVisible();
});

test("photo to saved plan, with corrected measurements, a supplied seat and a private inventory", async ({
  page,
}) => {
  const originCity = "Osaka";
  await page.route("**/api/scan", async (r) => {
    await r.fulfill({
      json: {
        scanId: "photo-review-only",
        items: [
          {
            label: "Table",
            kind: "other",
            box: { x: 0.15, y: 0.3, w: 0.5, h: 0.4 },
          },
          { label: "Reading light", kind: "lamp" },
          { label: "Wrong suggestion", kind: "other" },
        ],
      },
    });
  });
  await page.goto("/room/scan");
  await page.getByLabel("Current city").fill(originCity);
  await page.getByLabel("Image file").setInputFiles("public/study.png");
  await button(page, "Scan photo").click();
  await page.getByLabel("Include Wrong suggestion").uncheck();
  await button(page, "Review Table").click();
  await page.getByLabel("Item name").fill("Oak desk");
  await page.getByLabel("Category").selectOption("desk");
  await page.getByLabel("Item width").fill("100");
  await page.getByLabel("Item depth").fill("60");
  await button(page, "Done").click();
  await button(page, "Confirm inventory (2)").click();
  await expect(page.getByText("Inventory updated")).toBeVisible();
  await expect(page.getByText("Wrong suggestion")).toHaveCount(0);
  await button(page, "Copy my room").click();
  await page.getByLabel("Destination city").fill("Beppu");
  await page.getByLabel("Available width").fill("95");
  await page.getByLabel("Available depth").fill("65");
  await button(page, "Chair").click();
  await button(page, "Preview my new room").click();
  await expect(page.getByText("Desk is 5 cm too wide.")).toBeVisible();
  await button(page, "Desk, Missing").click();
  await page.getByLabel("Available width").fill("100");
  await button(page, "Apply changes").click();
  await expect(page.getByText("Exact fit. No spare clearance.")).toBeVisible();
  await save(page, "Small studio");
  await button(page, "My room").click();
  await page.getByText("Oak desk", { exact: true }).click();
  await page.getByLabel("Item width").fill("135");
  await button(page, "Save item").click();
  await expect(page.getByText("Inventory updated")).toBeVisible();
  await page.reload();
  await expect(page.getByText(/135 × 60/)).toBeVisible();
  await button(page, "Saved").click();
  await button(page, "Open plan").click();
  await page.reload();
  await expect(page.getByText("3 of 3 needs covered")).toBeVisible();
  await expect(page.getByText("Exact fit. No spare clearance.")).toBeVisible();
  const storage = await page.evaluate(
    () =>
      new Promise<string>((resolve, reject) => {
        const open = indexedDB.open("pocketroom");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const read = db
            .transaction("storage")
            .objectStore("storage")
            .get("workspace");
          read.onsuccess = () => {
            db.close();
            resolve(
              JSON.stringify(read.result, (_, v) =>
                v instanceof Blob ? "[BLOB]" : v,
              ),
            );
          };
          read.onerror = () => reject(read.error);
        };
      }),
  );
  expect(storage).toContain("Oak desk");
  expect(storage).not.toMatch(
    /\[BLOB\]|photo-review-only|data:image|"box"|Wrong suggestion/,
  );
});
