import { expect, test, type Page } from "@playwright/test";

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).first();

async function saveCopy(page: Page, name: string) {
  await button(page, "Save a copy").click();
  await page.getByLabel("Plan name").fill(name);
  await button(page, "Save plan").click();
  await expect(page.getByText("Plan saved")).toBeVisible();
}

test("browser Back cannot promote an invalid opening to a saved exact fit", async ({
  page,
}) => {
  await page.goto("/copy");
  await page.getByLabel("Available width").fill("119.9");
  await button(page, "Preview my new room").click();
  await button(page, "Edit setup").click();
  await page.getByLabel("Available width").fill("119.99");
  await button(page, "Preview my new room").click();
  await expect(page).toHaveURL(/\/copy$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/preview$/);
  await expect(page.getByText("Desk is 0.1 cm too wide.")).toBeVisible();
  await expect(page.getByText("2 of 3 needs covered")).toBeVisible();
  await saveCopy(page, "Back check");
  await page.reload();
  await button(page, "Open plan").click();
  await button(page, "Desk, Missing").click();
  await expect(page.getByLabel("Available width")).toHaveValue("119.9");
});

test("providing a desk keeps valid edits in the saved copy only", async ({
  page,
}) => {
  await page.goto("/copy");
  await button(page, "Preview my new room").click();
  await button(page, "Desk, Missing").click();
  await page.getByLabel("Available width").fill("125");
  await page.getByLabel("Desk depth").fill("61");
  await button(page, "Provided in Beppu").click();
  await button(page, "Apply changes").click();
  await saveCopy(page, "Supplied");
  await page.reload();
  await button(page, "Open plan").click();
  await button(page, "Desk, Already here").click();
  await button(page, "Provided in Beppu").click();
  await expect(page.getByLabel("Available width")).toHaveValue("125");
  await expect(page.getByLabel("Available depth")).toHaveValue("65");
  await expect(page.getByLabel("Desk width")).toHaveValue("120");
  await expect(page.getByLabel("Desk depth")).toHaveValue("61");
  await button(page, "Apply changes").click();
  await expect(page.getByText(/4 cm of spare depth/)).toBeVisible();
  await button(page, "My room").click();
  await expect(page.getByText(/120 × 60 cm/)).toBeVisible();
});

test("a malformed number cannot be hidden by switching desks or selecting provided", async ({
  page,
}) => {
  await page.goto("/copy");
  await button(page, "Preview my new room").click();
  await button(page, "Desk, Missing").click();
  const width = page.getByLabel("Desk width");
  const desk = page.getByLabel("From my room");
  await width.fill("");
  await width.pressSequentially("1e");
  expect(
    await width.evaluate((el: HTMLInputElement) => el.validity.badInput),
  ).toBe(true);
  await desk.selectOption("");
  await expect(desk).toHaveValue("d");
  await button(page, "Provided in Beppu").click();
  await expect(width).toBeVisible();
  await button(page, "Apply changes").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await width.fill("120");
  await desk.selectOption("");
  await button(page, "Apply changes").click();
  await saveCopy(page, "No desk selected");
  await page.reload();
  await button(page, "Open plan").click();
  await button(page, "Desk, Missing").click();
  await desk.selectOption("d");
  await expect(width).toHaveValue("120");
  await width.fill("");
  await desk.selectOption("");
  await desk.selectOption("d");
  await expect(width).toHaveValue("");
  await button(page, "Apply changes").click();
  await expect(page.getByText("Confirm desk width.")).toBeVisible();
});

test("partial sizes survive scan review, search, reload and copy-only edits", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.route("**/api/scan", (route) =>
    route.fulfill({
      json: { items: [{ kind: "desk", label: "Writing table" }] },
    }),
  );
  await page.goto("/room/scan");
  await page.getByLabel("Current city").fill("Osaka");
  await page.getByLabel("Image file").setInputFiles("public/study.png");
  await button(page, "Scan photo").click();
  await expect(page.getByText(/Check the suggested items/)).toBeVisible();
  await page.getByRole("button", { name: /1\. Writing table/ }).click();
  const width = page.getByLabel("Item width");
  await expect(width).toHaveAccessibleDescription(/left to right/);
  await expect(page.getByLabel("Item depth")).toHaveAccessibleDescription(
    /front to back/,
  );
  await width.fill("0");
  await button(page, "Done").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await width.fill("120");
  await page.getByLabel("Location", { exact: true }).fill("Window");
  await button(page, "Done").click();
  await expect(page.getByText(/Width 120 cm · Depth unknown/)).toBeVisible();
  await button(page, "Confirm inventory (1)").click();
  await expect(page.getByText("Inventory updated")).toBeVisible();
  await page.reload();
  await page.getByLabel("Search inventory").fill("window");
  await expect(
    page.getByText("Window · Width 120 cm · Depth unknown"),
  ).toBeVisible();
  await button(page, "Copy my room").click();
  await page.getByLabel("Destination city").fill("Beppu");
  await expect(page.getByLabel("Available width")).toHaveAccessibleDescription(
    /narrowest clear width/,
  );
  await page.getByLabel("Available width").fill("90");
  await button(page, "Preview my new room").click();
  await expect(page.getByText("Desk is 30 cm too wide.")).toBeVisible();
  await button(page, "Desk, Missing").click();
  await page.getByLabel("Available width").fill("125");
  await button(page, "Apply changes").click();
  await expect(page.getByText(/Measure the desk’s depth/)).toBeVisible();
  await button(page, "Desk, Check size").click();
  await page.getByLabel("Desk depth").fill("60");
  await button(page, "Apply changes").click();
  await expect(
    page.getByText(/Ask the host to confirm at least 60 cm of clear depth/),
  ).toBeVisible();
  await button(page, "My room").click();
  await page.getByText("Writing table", { exact: true }).click();
  await expect(page.getByLabel("Item depth")).toHaveValue("");
  await width.fill("");
  await page.getByLabel("Item depth").fill("60");
  await button(page, "Save item").click();
  await expect(page.getByText("Inventory updated")).toBeVisible();
  await page.reload();
  await expect(
    page.getByText("Window · Width unknown · Depth 60 cm"),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
});

test("depth obstruction, exact width, cancel and undo use the active draft", async ({
  page,
}) => {
  await page.goto("/copy");
  await page.getByLabel("Available width").fill("125");
  await page.getByLabel("Available depth").fill("50");
  await button(page, "Preview my new room").click();
  await expect(page.getByText("Desk is 10 cm too deep.")).toBeVisible();
  await expect(page.getByText(/needs 60 cm of clear depth/)).toBeVisible();
  await button(page, "Desk, Missing").click();
  await expect(page.locator(".bars b")).toHaveText(["Depth", "Width"]);
  await page.getByLabel("Available width").fill("90");
  await button(page, "Close").click();
  await expect(page.getByText("Desk is 10 cm too deep.")).toBeVisible();
  await button(page, "Desk, Missing").click();
  await page.getByLabel("Available width").fill("120");
  await page.getByLabel("Available depth").fill("65");
  await button(page, "Apply changes").click();
  await expect(page.getByText(/No spare width\. Recheck/)).toBeVisible();
  await button(page, "Undo").click();
  await expect(page.getByText(/needs 60 cm of clear depth/)).toBeVisible();
});

test("comparison distinguishes a replacement chair from its identical predecessor", async ({
  page,
}) => {
  async function bringChair(name: string) {
    await button(page, "Copy my room").click();
    await button(page, "Chair").click();
    await button(page, "Preview my new room").click();
    await expect(button(page, "Chair, From home")).toBeVisible();
    await saveCopy(page, name);
  }
  await page.goto("/room");
  await bringChair("Original");
  await button(page, "My room").click();
  await button(page, "Chair").click();
  page.once("dialog", (dialog) => dialog.accept());
  await button(page, "Remove item").click();
  await expect(page.getByText("Item removed")).toBeVisible();
  await button(page, "Add item").click();
  await page.getByLabel("Item name").fill("Green chair");
  await page.getByLabel("Category").selectOption("chair");
  await page.getByLabel("Location", { exact: true }).fill("By window");
  await button(page, "Save item").click();
  await expect(page.getByText("Inventory updated")).toBeVisible();
  await bringChair("Replacement");
  await page.reload();
  await page
    .getByRole("article")
    .filter({ hasText: "Replacement" })
    .getByRole("button", { name: "Compare" })
    .click();
  const dialog = page.getByRole("dialog", { name: "Compare plans" });
  const chair = dialog.locator("section").first();
  await expect(chair.getByRole("heading")).toHaveText("Chair");
  await expect(chair.getByText("Different")).toBeVisible();
  await expect(chair.getByText("Bring Green chair")).toHaveCount(2);
  await expect(
    chair.getByText("By window · #c", { exact: true }),
  ).toBeVisible();
  await expect(chair.getByText(/^By window · #[0-9a-f]{4}$/)).toBeVisible();
  await expect(dialog.getByText("Same", { exact: true })).toHaveCount(2);
});

test("compare saved desks after changing the source and reload on a narrow phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto("/copy");
  await button(page, "Desk or table").click();
  await button(page, "Preview my new room").click();
  await saveCopy(page, "Built-in");
  await expect(button(page, "Compare")).toHaveCount(0);
  await button(page, "Open plan").click();
  await button(page, "Desk, Already here").click();
  await button(page, "Provided in Beppu").click();
  await page.getByLabel("Available width").fill("125");
  await button(page, "Apply changes").click();
  await saveCopy(page, "Wide room");
  await button(page, "My room").click();
  await button(page, "Desk").click();
  await page.getByLabel("Item width").fill("135");
  await button(page, "Save item").click();
  await expect(page.getByText("Inventory updated")).toBeVisible();
  await button(page, "Saved").click();
  await page.reload();
  const wide = page.getByRole("article").filter({ hasText: "Wide room" });
  await expect(wide).toContainText("Bring Birch desk");
  await expect(
    page.getByRole("article").filter({ hasText: "Built-in" }),
  ).toContainText("Desk supplied in Beppu");
  await expect(page.getByText(/3 of 3 needs covered/)).toHaveCount(2);
  await wide.getByRole("button", { name: "Compare" }).click();
  const dialog = page.getByRole("dialog", { name: "Compare plans" });
  await expect(dialog.getByText("Different")).toHaveCount(1);
  await expect(dialog.getByText("Same", { exact: true })).toHaveCount(2);
  await expect(dialog.getByText(/120 × 60 cm/)).toHaveCount(2);
  await expect(dialog).not.toContainText("135");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(page, "Close").click();
  await wide.getByRole("button", { name: "Open plan" }).click();
  await expect(page.getByText(/5 cm of spare width/)).toBeVisible();
  await button(page, "Copy again from Seoul").click();
  await button(page, "Preview my new room").click();
  await expect(page.getByText("Desk is 45 cm too wide.")).toBeVisible();
});

test("seven desk openings, keyboard access and the reachable Apply button", async ({
  page,
}) => {
  await page.goto("/copy");
  await button(page, "Preview my new room").click();
  for (const [width, depth, message] of [
    ["90", "65", "Desk is 30 cm too wide."],
    ["125", "50", "Desk is 10 cm too deep."],
    ["90", "50", "Desk is 30 cm too wide and 10 cm too deep."],
    ["120", "65", "Exact fit. No spare clearance."],
    ["90", "", "Desk is 30 cm too wide."],
    ["125", "", "Confirm available depth."],
    ["125", "65", "Within the entered dimensions."],
  ]) {
    const desk = page.getByRole("button", { name: /^Desk, / });
    await desk.press("Enter");
    await expect(button(page, "Close")).toBeFocused();
    await page.getByLabel("Available width").fill(width);
    await page.getByLabel("Available depth").fill(depth);
    await page.keyboard.press("Tab");
    const apply = button(page, "Apply changes");
    await expect(apply).toBeFocused();
    await expect(apply).toBeInViewport();
    await apply.press("Enter");
    await expect(page.getByText(message, { exact: true })).toBeVisible();
  }
  await button(page, "Desk, From home").click();
  await button(page, "Must bring this item").click();
  await button(page, "Provided in Beppu").click();
  await button(page, "Apply changes").click();
  await expect(button(page, "Desk, Conflict")).toBeVisible();
  await button(page, "Undo").click();
  await button(page, "Desk, From home").click();
  await page.getByLabel("Desk width").fill("180");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(button(page, "Desk, From home")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
