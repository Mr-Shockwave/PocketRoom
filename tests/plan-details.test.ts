import { describe, expect, test } from "vitest";
import { evaluateSetup, example, Saved } from "../lib/domain";
import { itemDetails, sizeText } from "../lib/item-details";
import { comparePlans, deskGuidance, deskOutcome } from "../lib/plan-details";

function plan(id = "wide"): Saved {
  const copy = structuredClone(example);
  copy.inputs.deskSpace.widthCm = 125;
  return { ...copy, id, name: id, created: 1 };
}

function details(p: Saved) {
  const { results } = evaluateSetup(p);
  return {
    guidance: deskGuidance(p, results),
    outcome: deskOutcome(p, results),
  };
}

describe("inventory descriptions", () => {
  test("keeps both axes visible when only one is known", () => {
    expect(sizeText({ widthCm: 0.1, depthCm: null })).toBe(
      "Width 0.1 cm · Depth unknown",
    );
    expect(sizeText({ widthCm: null, depthCm: 60 })).toBe(
      "Width unknown · Depth 60 cm",
    );
    expect(sizeText(example.items[0])).toBe("120 × 60 cm");
    expect(sizeText(example.items[1])).toBe("");
  });
  test("same-name chairs sharing a location have distinct identifiers", () => {
    const first = { ...example.items[1], id: "item-1111" };
    const second = { ...first, id: "item-2222", label: " GREEN CHAIR " };
    expect(itemDetails(first, [first, second])).toBe("By window · #1111");
    expect(itemDetails(second, [first, second])).toBe("By window · #2222");
    expect(itemDetails(first, [first])).toBe("By window");
  });
});

describe("desk decisions", () => {
  test("a known overrun takes priority over another unknown axis", () => {
    const p = plan();
    p.inputs.deskSpace = { widthCm: 90, depthCm: null };
    expect(details(p).guidance).toContain("120 cm of clear width");
    expect(details(p).outcome).toBe("Desk unresolved · 30 cm too wide");
    p.inputs.deskSpace.depthCm = 50;
    expect(details(p).outcome).toBe(
      "Desk unresolved · 30 cm too wide and 10 cm too deep",
    );
    p.slots[0].pinned = true;
    expect(details(p).guidance).toContain("unpin");
    expect(details(p).outcome).toContain("Pinned desk");
    p.inputs.provided.push("surface");
    expect(details(p).outcome).toBe("Choose which desk to use");
    expect(details(p).guidance).toContain("supplied");
  });
  test("asks for the desk before asking the host", () => {
    const p = plan();
    p.inputs.deskSpace.depthCm = null;
    expect(details(p).outcome).toBe("Check desk size");
    expect(details(p).guidance).toContain("60 cm of clear depth");
    p.items[0].depthCm = null;
    expect(details(p).guidance).toContain("desk’s depth");
    p.inputs.provided.push("surface");
    expect(details(p).outcome).toBe("Desk supplied in Beppu");
  });
  test("keeps exact axes and fractional spare space consistent with the planner", () => {
    const p = plan();
    p.inputs.deskSpace.widthCm = 120.1;
    expect(details(p).guidance).toContain(
      "0.1 cm of spare width and 5 cm of spare depth",
    );
    p.inputs.deskSpace.depthCm = 60;
    expect(details(p).guidance).toContain("No spare depth");
    p.inputs.deskSpace.widthCm = 120;
    expect(details(p).guidance).toContain("No spare width and depth");
  });
  test("distinguishes unselected desks from an omitted need regardless of slot order", () => {
    const p = plan();
    p.slots.reverse();
    expect(details(p).outcome).toBe("Bring Birch desk");
    p.slots[2].itemId = null;
    expect(details(p).outcome).toBe("Desk needed");
    p.slots.pop();
    expect(details(p)).toEqual({ guidance: undefined, outcome: undefined });
  });
});

describe("saved alternatives", () => {
  test("replacement chairs with matching descriptions get distinct saved IDs even when suffixes collide", () => {
    const first = plan("first");
    const second = plan("second");
    for (const p of [first, second]) {
      p.inputs.provided = [];
      p.items[1].id = p.slots[1].itemId = p.id + "-abcd";
    }
    const original = structuredClone([first, second]);
    const rows = comparePlans(first, second);
    expect(rows[0].need).toBe("seat");
    expect(rows[0].different).toBe(true);
    expect(rows[0].versions.map((v) => v.detail)).toEqual([
      "By window · #t-abcd",
      "By window · #d-abcd",
    ]);
    expect(rows.slice(1).every((row) => !row.different)).toBe(true);
    expect([first, second]).toEqual(original);
  });
  test("compares the union of needs, changed rows first, without altering either version", () => {
    const first = plan();
    const second = plan("different");
    second.slots.pop();
    second.sourceRevision++;
    const before = structuredClone([first, second]);
    const rows = comparePlans(first, second);
    expect(rows.map((row) => [row.need, row.different])).toEqual([
      ["light", true],
      ["surface", false],
      ["seat", false],
    ]);
    expect(rows[0].versions[1].outcome).toBe("Not requested");
    expect([first, second]).toEqual(before);
  });
  test("matching labels or coverage cannot hide different identities or measurements", () => {
    const first = plan();
    const second = plan("different");
    second.items[0].depthCm = 62;
    second.items[1].id = second.slots[1].itemId = "other-chair";
    expect(comparePlans(first, second).map((r) => r.different)).toEqual([
      true,
      true,
      false,
    ]);
    second.room.id = "other";
    second.items.forEach((i) => (i.roomId = second.room.id));
    expect(comparePlans(first, second).every((r) => r.different)).toBe(true);
  });
});
