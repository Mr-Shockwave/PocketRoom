import { describe, expect, test } from "vitest";
import { normalize, overlap } from "../lib/scan";
const chair = { label: "Chair", kind: "chair", box_2d: [200, 100, 700, 900] };
describe("OpenAI candidate review", () => {
  test("normalizes relative boxes and excludes unwanted fields", () => {
    expect(
      normalize({ items: [{ ...chair, widthCm: 100, price: 1000 }] }),
    ).toEqual([
      {
        kind: "chair",
        label: "Chair",
        box: { x: 0.1, y: 0.2, w: 0.8, h: 0.5 },
      },
    ]);
  });
  test("skips bad enums but retains a valid item with malformed bounds", () => {
    expect(
      normalize({
        items: [
          { ...chair, kind: "deskLamp" },
          { ...chair, box_2d: [400, 400, 1, 1] },
        ],
      }),
    ).toEqual([{ kind: "chair", label: "Chair" }]);
  });
  test("empty and malformed responses are distinct", () => {
    expect(normalize({ items: [] })).toEqual([]);
    expect(() => normalize([])).toThrow();
  });
  test("overlap is advisory, no destructive deduplication", () => {
    const rows = normalize({ items: [chair, chair] });
    expect(rows.length).toBe(2);
    expect(overlap(rows[0].box, rows[1].box)).toBeCloseTo(1);
  });
});
