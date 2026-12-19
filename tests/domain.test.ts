import { describe, test, expect } from "vitest";
import { evaluateSetup, example, savedForReview } from "../lib/domain";
import { cases } from "../fixtures/cases.json";
describe("copy my room", () => {
  for (const row of cases)
    test(row.name, () => {
      const plan = structuredClone(example);
      for (const [path, value] of Object.entries(row.patch)) {
        const keys = path.split("."),
          last = keys.pop()!;
        const target = keys.reduce((o, k) => Reflect.get(o, k), plan);
        Reflect.set(target, last, value);
      }
      const untouched = structuredClone(plan);
      const { results, covered } = evaluateSetup(plan);
      expect(results.map((r) => r.status)).toEqual(row.statuses);
      expect(results[0].reason).toBe(row.reason);
      expect(covered).toBe(row.covered);
      if (row.overWidthCm) expect(results[0].overWidthCm).toBe(row.overWidthCm);
      if (row.overDepthCm) expect(results[0].overDepthCm).toBe(row.overDepthCm);
      expect(plan).toEqual(untouched);
    });
  test("fractional measurements", () => {
    const p = structuredClone(example);
    p.inputs.deskSpace.widthCm = 119.9;
    expect(evaluateSetup(p).results[0].overWidthCm).toBe(0.1);
  });
  test("only accepts tenths of a centimeter in range or an unknown size", () => {
    const p = structuredClone(example);
    for (const value of [0, -1, 0.01, 119.99, 2000.1, NaN, Infinity]) {
      p.inputs.deskSpace.widthCm = value;
      expect(() => evaluateSetup(p)).toThrow();
      p.inputs.deskSpace.widthCm = 125;
      p.items[0].depthCm = value;
      expect(() => evaluateSetup(p)).toThrow();
      p.items[0].depthCm = 60;
    }
    for (const value of [null, 0.1, 120.1, 1999.9, 2000]) {
      p.inputs.deskSpace.depthCm = value;
      expect(() => evaluateSetup(p)).not.toThrow();
    }
  });
  test("a previously saved invalid axis needs confirmation without changing the snapshot", () => {
    const saved = {
      ...structuredClone(example),
      id: "old",
      name: "Old plan",
      created: 1,
    };
    saved.inputs.deskSpace.widthCm = 119.99;
    const reviewed = savedForReview(saved);
    expect(evaluateSetup(reviewed).results[0].reason).toBe("MEASURE");
    expect(reviewed.inputs.deskSpace).toEqual({ widthCm: null, depthCm: 65 });
    expect(saved.inputs.deskSpace.widthCm).toBe(119.99);
  });
  test("rejects corrupt references and empty slots", () => {
    for (const slots of [
      [],
      [example.slots[0], example.slots[0]],
      [{ ...example.slots[1], itemId: "d" }],
      [{ ...example.slots[0], pinned: true, itemId: null }],
    ])
      expect(() => evaluateSetup({ ...example, slots })).toThrow();
  });
  test("only counts selected needs, even with extra copies", () => {
    const p = structuredClone(example);
    p.items.push({ ...p.items[1], id: "another" });
    p.slots.shift();
    expect(evaluateSetup(p).covered).toBe(2);
  });
});
