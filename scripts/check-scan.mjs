// Explicitly opt in to a single potentially billable scan of the bundled artwork.
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const url = new URL("http://127.0.0.1:3000/api/scan");
const port = Number(process.env.PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error("Expected a local PORT between 1 and 65535.");
  process.exit(1);
}
url.port = String(port);
if (!process.argv.includes("--live")) {
  console.error(
    "This sends the included study.png to OpenAI through the local app. One scan can use API credits. Run npm run check:scan -- --live to proceed.",
  );
  process.exit(1);
}
const file = fileURLToPath(new URL("../public/study.png", import.meta.url));
const data = await sharp(file)
  .resize(1280, 1280, { fit: "inside", withoutEnlargement: true })
  .jpeg({ quality: 85 })
  .toBuffer();
const form = new FormData();
form.set("image", new Blob([data], { type: "image/jpeg" }), "example.jpg");
try {
  const response = await fetch(url, {
    method: "POST",
    headers: { Origin: url.origin },
    body: form,
    redirect: "error",
    signal: AbortSignal.timeout(35000),
  });
  const json = await response.json();
  if (!response.ok) {
    console.error(
      "Scan failed (" +
        response.status +
        "). " +
        (json.error || "Check the running app."),
    );
    process.exitCode = 1;
  } else if (!Array.isArray(json.items) || !json.items.length) {
    console.error("The scan returned no usable items for the study scene.");
    process.exitCode = 1;
  } else {
    console.table(
      json.items.map(({ label, kind, box }) => ({
        label,
        kind,
        marker: !!box,
      })),
    );
    const missed = ["desk", "chair", "lamp"].filter(
      (kind) => !json.items.some((i) => i.kind === kind),
    );
    if (missed.length) {
      console.warn(
        "The endpoint responded, but please check these missing categories — " +
          missed.join(", "),
      );
      process.exitCode = 1;
    } else {
      console.log(
        "The example produced a desk, a chair and a lamp. Review positioning and any extra detections in the app.",
      );
    }
  }
} catch {
  console.error(
    "Could not complete a scan via " +
      url.origin +
      ". Check that PocketRoom is running locally on that port.",
  );
  process.exitCode = 1;
}
