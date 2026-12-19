import {
  differenceCm,
  evaluateSetup,
  Item,
  needs,
  Need,
  overrunText,
  Plan,
  Result,
  Saved,
} from "./domain";
import { locationText, sizeText } from "./item-details";

// Read only the evaluated copy, including when the original room has changed.
export function deskOutcome(plan: Plan, results: Result[]) {
  const desk = results.find((r) => r.need === "surface");
  if (!desk) return;
  switch (desk.reason) {
    case "ALREADY_THERE":
      return "Desk supplied in " + plan.inputs.city;
    case "WITHIN_INPUTS":
      return "Bring " + plan.items.find((i) => i.id === desk.itemId)!.label;
    case "NO_SOURCE":
      return "Desk needed";
    case "MEASURE":
      return "Check desk size";
    case "PIN_VS_PROVIDED":
      return "Choose which desk to use";
    case "PIN_TOO_LARGE":
      return "Pinned desk · " + overrunText(desk);
    case "TOO_LARGE":
      return "Desk unresolved · " + overrunText(desk);
  }
}

export function deskGuidance(plan: Plan, results: Result[]) {
  const result = results.find((r) => r.need === "surface");
  if (!result) return;
  const desk = plan.items.find((i) => i.id === result.itemId);
  if (result.reason === "ALREADY_THERE")
    return desk
      ? `You can leave ${desk.label} in ${plan.room.city}.`
      : undefined;
  if (result.reason === "PIN_VS_PROVIDED")
    return "Unpin your desk to use the supplied one, or turn off the supplied desk to check yours.";
  if (!desk) return "Choose a desk from home or check whether one is supplied.";
  const { widthCm: width, depthCm: depth } = desk;
  const space = plan.inputs.deskSpace;
  if (result.overWidthCm || result.overDepthCm) {
    const required = [
      result.overWidthCm && width + " cm of clear width",
      result.overDepthCm && depth + " cm of clear depth",
    ]
      .filter(Boolean)
      .join(" and ");
    const action =
      result.reason === "PIN_TOO_LARGE"
        ? "Check the opening again or unpin the desk to use an alternative."
        : "Check for a built-in desk or choose a smaller one.";
    return `This desk needs ${required}. ${action}`;
  }
  if (width === null || depth === null) {
    const missing = [width === null && "width", depth === null && "depth"]
      .filter(Boolean)
      .join(" and ");
    return `Measure the desk’s ${missing} at its widest points first.`;
  }
  if (space.widthCm === null || space.depthCm === null) {
    const missing = [
      space.widthCm === null && width + " cm of clear width",
      space.depthCm === null && depth + " cm of clear depth",
    ]
      .filter(Boolean)
      .join(" and ");
    return `Ask the host to confirm at least ${missing}.`;
  }
  const w = differenceCm(space.widthCm, width);
  const d = differenceCm(space.depthCm, depth);
  if (w === 0 || d === 0) {
    const exact = [w === 0 && "width", d === 0 && "depth"]
      .filter(Boolean)
      .join(" and ");
    return `No spare ${exact}. Recheck the opening before moving.`;
  }
  return `The desk leaves ${w} cm of spare width and ${d} cm of spare depth.`;
}

function snapshot(plan: Saved, results: Result[], need: Need, peers: Item[]) {
  const result = results.find((r) => r.need === need);
  if (!result) return { plan, outcome: "Not requested", detail: "" };
  const item = plan.items.find((i) => i.id === result.itemId);
  const pinned = plan.slots.find((s) => s.need === need)?.pinned;
  const outcome =
    need === "surface"
      ? deskOutcome(plan, results)
      : result.status === "own"
        ? "Bring " + item!.label
        : result.message;
  const detail = [
    item &&
      result.status !== "own" &&
      (result.status === "provided" ? "Instead of " : "") + item.label,
    item && locationText(item, peers),
    item && sizeText(item),
    pinned && "Must bring",
    need === "surface" &&
      "Opening · " + (sizeText(plan.inputs.deskSpace) || "Unknown"),
  ]
    .filter(Boolean)
    .join(" · ");
  return { plan, result, item, pinned, outcome, detail };
}

function differs(
  a: ReturnType<typeof snapshot>,
  b: ReturnType<typeof snapshot>,
) {
  const x = a.item,
    y = b.item;
  if (
    a.result?.status !== b.result?.status ||
    a.result?.reason !== b.result?.reason ||
    a.pinned !== b.pinned ||
    x?.id !== y?.id ||
    x?.roomId !== y?.roomId ||
    x?.label !== y?.label ||
    x?.location !== y?.location ||
    x?.widthCm !== y?.widthCm ||
    x?.depthCm !== y?.depthCm
  )
    return true;
  if (
    a.result?.status === "provided" &&
    a.plan.inputs.city !== b.plan.inputs.city
  )
    return true;
  const left = a.plan.inputs.deskSpace,
    right = b.plan.inputs.deskSpace;
  return (
    a.result?.need === "surface" &&
    (left.widthCm !== right.widthCm || left.depthCm !== right.depthCm)
  );
}

export function comparePlans(first: Saved, second: Saved) {
  const a = evaluateSetup(first).results;
  const b = evaluateSetup(second).results;
  // A replacement can look identical even if each saved room has only one.
  const peers = [...first.items, ...second.items];
  return needs
    .filter((need) => [...a, ...b].some((r) => r.need === need))
    .map((need) => {
      const left = snapshot(first, a, need, peers);
      const right = snapshot(second, b, need, peers);
      return { need, different: differs(left, right), versions: [left, right] };
    })
    .sort((x, y) => Number(y.different) - Number(x.different));
}
