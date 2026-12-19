import { z } from "zod";
import { kinds, Kind } from "./domain";
export type Box = { x: number; y: number; w: number; h: number };
export type Detection = { label: string; kind: Kind; box?: Box };
const row = z.object({
  label: z.string().trim().min(1),
  kind: z.enum(kinds),
  box_2d: z.unknown().optional(),
});
export function normalize(input: unknown): Detection[] {
  const { items } = z.object({ items: z.array(z.unknown()) }).parse(input);
  return items.slice(0, 12).flatMap((x) => {
    const point = row.safeParse(x);
    if (!point.success) return [];
    const { label, kind, box_2d: b } = point.data;
    const obj: Detection = { label: label.slice(0, 60), kind };
    if (
      Array.isArray(b) &&
      b.length === 4 &&
      b.every((n) => Number.isFinite(n) && n >= 0 && n <= 1000) &&
      b[0] < b[2] &&
      b[1] < b[3]
    )
      obj.box = {
        x: b[1] / 1000,
        y: b[0] / 1000,
        w: (b[3] - b[1]) / 1000,
        h: (b[2] - b[0]) / 1000,
      };
    return [obj];
  });
}
export function overlap(a?: Box, b?: Box) {
  if (!a || !b) return 0;
  const inter =
    Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
    Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  return inter / (a.w * a.h + b.w * b.h - inter);
}
export async function resize(file: File) {
  if (!file.size || file.size > 15 * 1024 * 1024)
    throw Error("Choose a photo under 15 MB.");
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    throw Error("Choose a JPEG, PNG or WebP image.");
  const img = await createImageBitmap(file, {
    imageOrientation: "from-image",
  }).catch(() => {
    throw Error("Cannot read this photo. Try a JPEG instead.");
  });
  try {
    if (!img.width || !img.height || img.width * img.height > 32000000)
      throw Error("Choose a smaller photo (up to 32 megapixels).");
    const canvas = document.createElement("canvas"),
      scale = Math.min(1, 1280 / Math.max(img.width, img.height));
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("Photo preview unavailable.");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    for (const q of [0.88, 0.69, 0.5]) {
      const blob = await new Promise<Blob | null>((res) =>
        canvas.toBlob(res, "image/jpeg", q),
      );
      if (blob && blob.size > 0 && blob.size < 1024 * 1024) return blob;
    }
    throw Error("Try a smaller photo.");
  } finally {
    img.close();
  }
}
