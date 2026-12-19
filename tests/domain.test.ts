import { describe, test, expect } from "vitest";
import { evaluateSetup, example } from "../lib/domain";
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
