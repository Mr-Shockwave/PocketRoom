import { Item, Size, kindNames } from "./domain";

export function sizeText({ widthCm, depthCm }: Size) {
  if (widthCm !== null && depthCm !== null) return `${widthCm} × ${depthCm} cm`;
  if (widthCm !== null) return `Width ${widthCm} cm · Depth unknown`;
  if (depthCm !== null) return `Width unknown · Depth ${depthCm} cm`;
  return "";
}

export function sameItemName(a: Item, b: Item) {
  return (
    a.kind === b.kind &&
    a.label.trim().toLowerCase() === b.label.trim().toLowerCase()
  );
}

// Names and locations are editable. Use the stable ID to distinguish ties.
export function matchSuffix(item: Item, peers: Item[]) {
  const place = item.location.trim().toLowerCase();
  const tied = peers.filter(
    (other) =>
      other.id !== item.id &&
      sameItemName(item, other) &&
      place === other.location.trim().toLowerCase(),
  );
  if (!tied.length) return "";
  let length = 4;
  while (
    length < item.id.length &&
    tied.some((other) => other.id.slice(-length) === item.id.slice(-length))
  ) {
    length++;
  }
  return "#" + item.id.slice(-length);
}

export function locationText(item: Item, peers: Item[]) {
  return [item.location.trim(), matchSuffix(item, peers)]
    .filter(Boolean)
    .join(" · ");
}

export function itemDetails(item: Item, peers: Item[]) {
  return (
    [locationText(item, peers), sizeText(item)].filter(Boolean).join(" · ") ||
    kindNames[item.kind]
  );
}
