import { z } from "zod";
import sample from "../fixtures/study.json";
export const kinds = ["desk", "chair", "lamp", "other"] as const;
export const needs = ["surface", "seat", "light"] as const;
export const kindOf = {
  surface: "desk",
  seat: "chair",
  light: "lamp",
} as const;
export const titles = { surface: "Desk", seat: "Chair", light: "Desk lamp" };
export const kindNames = {
  desk: "Desk or table",
  chair: "Chair",
  lamp: "Desk lamp",
  other: "Other",
};
const str = z.string().trim().min(1).max(80);
export function validMeasure(v: number | null): v is number {
  return v !== null && v >= 0.1 && v <= 2000 && Number.isInteger(v * 10);
}
const measure = z.number().refine(validMeasure).nullable();
const size = z.object({ widthCm: measure, depthCm: measure });
export const itemSchema = size.extend({
  id: str,
  label: str,
  roomId: str,
  location: z.string().max(100),
  kind: z.enum(kinds),
  source: z.enum(["example", "manual", "scan"]),
});
const roomSchema = z.object({ id: str, city: str, name: str });
const slotSchema = z.object({
  need: z.enum(needs),
  itemId: str.nullable(),
  pinned: z.boolean(),
});
export const planSchema = z.object({
  room: roomSchema,
  sourceRevision: z.number(),
  items: itemSchema.array(),
  slots: slotSchema.array().min(1),
  inputs: z.object({
    city: str,
    deskSpace: size,
    provided: z.enum(needs).array(),
  }),
});
export type Item = z.infer<typeof itemSchema>;
export type Kind = Item["kind"];
export type Room = z.infer<typeof roomSchema>;
export type Need = (typeof needs)[number];
export type Slot = z.infer<typeof slotSchema>;
export type Size = z.infer<typeof size>;
export type Plan = z.infer<typeof planSchema>;
export type Saved = Plan & { id: string; name: string; created: number };

// Older versions could save off-step measurements via browser Back. Treat
// those axes as unknown for review without rewriting the stored snapshot.
export function savedForReview(saved: Saved): Saved {
  function checked<T extends Size>(size: T): T {
    const widthCm = validMeasure(size.widthCm) ? size.widthCm : null;
    const depthCm = validMeasure(size.depthCm) ? size.depthCm : null;
    return widthCm === size.widthCm && depthCm === size.depthCm
      ? size
      : { ...size, widthCm, depthCm };
  }
  return {
    ...saved,
    items: saved.items.map(checked),
    inputs: { ...saved.inputs, deskSpace: checked(saved.inputs.deskSpace) },
  };
}
export type Workspace = {
  rooms: Room[];
  items: Item[];
  active: string;
  plans: Saved[];
  revision: number;
};
export const example = planSchema.parse(sample);
export const empty: Workspace = {
  rooms: [],
  items: [],
  plans: [],
  revision: 0,
  active: "",
};
export const uid = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (i) =>
    i.toString(16).padStart(2, "0"),
  ).join("");
export const blank = (kind: Kind = "other"): Item => ({
  id: uid(),
  label: "",
  kind,
  location: "",
  roomId: "new",
  source: "manual",
  widthCm: null,
  depthCm: null,
});
export function draft(room: Room, items: Item[], sourceRevision: number): Plan {
  const slots = needs.map((need) => {
    const choices = items.filter((i) => i.kind === kindOf[need]);
    const itemId = choices.length === 1 ? choices[0].id : null;
    return {
      need,
      itemId,
      pinned: room.id === example.room.id && need === "light" && !!itemId,
    };
  });
  return structuredClone({
    room,
    items,
    slots,
    sourceRevision,
    inputs:
      room.id === "seoul"
        ? example.inputs
        : {
            city: "",
            deskSpace: { widthCm: null, depthCm: null },
            provided: [],
          },
  });
}
export const statusText = {
  own: "From home",
  provided: "Already here",
  missing: "Missing",
  verify: "Check size",
  conflict: "Conflict",
};
export type Result = {
  need: Need;
  status: keyof typeof statusText;
  reason: string;
  message: string;
  itemId: string | null;
  overWidthCm?: number;
  overDepthCm?: number;
};
// Compare in millimeters so the fit check and the displayed clearances agree.
export function differenceCm(a: number, b: number) {
  return (Math.round(a * 10) - Math.round(b * 10)) / 10;
}
export function overrunText({
  overWidthCm,
  overDepthCm,
}: Pick<Result, "overWidthCm" | "overDepthCm">) {
  return [
    overWidthCm && overWidthCm + " cm too wide",
    overDepthCm && overDepthCm + " cm too deep",
  ]
    .filter(Boolean)
    .join(" and ");
}
export function evaluateSetup(raw: Plan) {
  const { slots, items, inputs, room } = planSchema.parse(raw);
  if (
    new Set(slots.map((s) => s.need)).size !== slots.length ||
    new Set(items.map((i) => i.id)).size !== items.length ||
    items.some((i) => i.roomId !== room.id)
  )
    throw Error("Invalid inventory or duplicate needs");
  const results = slots.map(({ need, itemId, pinned }): Result => {
    const item = items.find((x) => x.id === itemId);
    if (
      (itemId !== null && (!item || item.kind !== kindOf[need])) ||
      (pinned && !item)
    )
      throw Error("Invalid item selection");
    const make = (
      status: Result["status"],
      reason: string,
      message: string,
    ): Result => ({ status, reason, message, need, itemId });
    if (inputs.provided.includes(need))
      return pinned
        ? make(
            "conflict",
            "PIN_VS_PROVIDED",
            "Choose your item or the one already there.",
          )
        : make("provided", "ALREADY_THERE", "Provided in " + inputs.city);
    if (!item)
      return make(
        "missing",
        "NO_SOURCE",
        "No item selected. Choose one or mark as provided.",
      );
    if (need !== "surface") return make("own", "SELECTED", item.label);
    const delta = (a: number | null, b: number | null) =>
      a === null || b === null ? null : differenceCm(a, b);
    const w = delta(item.widthCm, inputs.deskSpace.widthCm),
      d = delta(item.depthCm, inputs.deskSpace.depthCm);
    const overrun = {
      ...(w && w > 0 ? { overWidthCm: w } : {}),
      ...(d && d > 0 ? { overDepthCm: d } : {}),
    };
    const errors = overrunText(overrun);
    if (errors)
      return {
        ...make(
          pinned ? "conflict" : "missing",
          pinned ? "PIN_TOO_LARGE" : "TOO_LARGE",
          "Desk is " + errors + ".",
        ),
        ...overrun,
      };
    if (w === null || d === null)
      return make(
        "verify",
        "MEASURE",
        "Confirm " +
          [
            item.widthCm === null ? "desk width" : "",
            item.depthCm === null ? "desk depth" : "",
            inputs.deskSpace.widthCm === null ? "available width" : "",
            inputs.deskSpace.depthCm === null ? "available depth" : "",
          ]
            .filter(Boolean)
            .join(", ") +
          ".",
      );
    return make(
      "own",
      "WITHIN_INPUTS",
      w === 0 || d === 0
        ? "Exact fit. No spare clearance."
        : "Within the entered dimensions.",
    );
  });
  return {
    results,
    covered: results.filter((r) => ["own", "provided"].includes(r.status))
      .length,
  };
}
