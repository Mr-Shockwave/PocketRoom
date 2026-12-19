import { useState, useEffect, useRef } from "react";
import {
  Camera,
  ImagePlus,
  PencilLine,
  Plus,
  Check,
  ChevronLeft,
  ScanLine,
  TriangleAlert,
} from "lucide-react";
import { Workspace, Room, Item, uid, blank, kindNames } from "@/lib/domain";
import {
  locationText,
  matchSuffix,
  sameItemName,
  sizeText,
} from "@/lib/item-details";
import { Box, Detection, resize, overlap } from "@/lib/scan";
import { ItemFields, Thumb, Modal } from "./Common";
// A previously chosen match that became invalid needs a fresh decision (null).
// Initial suggestions still default to adding separately.
type Candidate = {
  item: Item;
  box?: Box;
  checked: boolean;
  merge?: string | null;
};
export default function Scan({
  workspace,
  room,
  back,
  done,
  useExample,
}: {
  workspace: Workspace;
  room?: Room;
  back: () => void;
  useExample: () => void;
  done: (r: Room, items: Item[]) => void;
}) {
  const [target, setTarget] = useState<Room>(
    () => room ?? { id: uid(), city: "", name: "My room" },
  );
  const [photo, setPhoto] = useState<{ blob: Blob; url: string }>(),
    [busy, setBusy] = useState(""),
    [error, setError] = useState(""),
    [rows, setRows] = useState<Candidate[]>([]),
    [edit, setEdit] = useState<Item>();
  const [highlight, setHighlight] = useState<string>();
  const active = useRef<AbortController | null>(null),
    currentUrl = useRef<string | null>(null),
    gen = useRef(0),
    file = useRef<HTMLInputElement>(null),
    camera = useRef<HTMLInputElement>(null);
  useEffect(
    () => () => {
      gen.current++;
      active.current?.abort();
      if (currentUrl.current) URL.revokeObjectURL(currentUrl.current);
    },
    [],
  );
  function cancel() {
    gen.current++;
    active.current?.abort();
    active.current = null;
    setBusy("");
  }
  function discardPhoto() {
    cancel();
    if (currentUrl.current) URL.revokeObjectURL(currentUrl.current);
    currentUrl.current = null;
    setPhoto(undefined);
    setRows([]);
    setHighlight(undefined);
    setError("");
  }
  async function choose(f?: File) {
    // Cancelling the picker keeps the current choice. A real retake invalidates
    // the old photo before decoding so failure cannot leave it ready to send.
    if (!f) return;
    discardPhoto();
    const seq = gen.current;
    setBusy("Preparing photo…");
    try {
      const blob = await resize(f);
      if (seq === gen.current) {
        currentUrl.current = URL.createObjectURL(blob);
        setPhoto({ blob, url: currentUrl.current });
      }
    } catch (e) {
      if (seq === gen.current) setError((e as Error).message);
    } finally {
      if (seq === gen.current) setBusy("");
    }
  }
  async function scan() {
    if (!photo || photo.url !== currentUrl.current) return;
    cancel();
    const seq = gen.current;
    const controller = new AbortController();
    active.current = controller;
    const slow = setTimeout(() => {
      if (seq === gen.current) setBusy("Still scanning…");
    }, 8000);
    const timer = setTimeout(() => controller.abort(), 25000);
    setBusy("Identifying furniture…");
    setError("");
    try {
      const form = new FormData();
      form.set("image", photo.blob, "room.jpg");
      const res = await fetch("/api/scan", {
        method: "POST",
        body: form,
        signal: controller.signal,
      });
      const data = await res.json();
      if (seq !== gen.current) return;
      if (!res.ok) throw Error(data.error || "Please retry.");
      if (!data.items?.length)
        throw Error(
          "No clear items found. Try a closer view or add items manually.",
        );
      setRows(
        data.items.map((d: Detection) => ({
          item: {
            ...blank(d.kind),
            source: "scan",
            label: d.label,
            roomId: target.id,
          },
          box: d.box,
          checked: true,
        })),
      );
    } catch (e) {
      if (seq === gen.current)
        setError(
          controller.signal.aborted
            ? "Scan timed out. Retry or add items manually."
            : (e as Error).message,
        );
    } finally {
      clearTimeout(slow);
      clearTimeout(timer);
      if (active.current === controller) active.current = null;
      if (seq === gen.current) setBusy("");
    }
  }
  function matches(i: Item) {
    return workspace.items.filter(
      (x) => x.roomId === target.id && sameItemName(x, i),
    );
  }
  function reviewedItem({ item, merge }: Candidate): Item {
    const old = merge ? matches(item).find((i) => i.id === merge) : undefined;
    return {
      ...item,
      roomId: target.id,
      id: old?.id ?? item.id,
      location: item.location || old?.location || "",
      widthCm: item.widthCm ?? old?.widthCm ?? null,
      depthCm: item.depthCm ?? old?.depthCm ?? null,
    };
  }
  function patch(id: string, v: Partial<Candidate>) {
    setRows(rows.map((r) => (r.item.id === id ? { ...r, ...v } : r)));
  }
  const selected = rows.filter((r) => r.checked);
  const count = selected.length;
  const canConfirm =
    count > 0 &&
    !!target.name.trim() &&
    !!target.city.trim() &&
    selected.every((r) => r.merge !== null);
  function save() {
    if (!canConfirm) return;
    const ids = selected.map((r) => r.merge || r.item.id);
    if (new Set(ids).size !== ids.length) {
      setError("Two rows update the same item. Add one separately.");
      return;
    }
    done(
      { ...target, name: target.name.trim(), city: target.city.trim() },
      selected.map(reviewedItem),
    );
  }
  return (
    <>
      <button className="back" onClick={back}>
        <ChevronLeft />
        My room
      </button>
      <h1>
        {rows.length ? "Review items" : room ? "Add to my room" : "New room"}
      </h1>
      <div className="columns scan">
        <div>
          <div className={"capture " + (photo ? "hasPhoto" : "")}>
            {photo ? (
              <>
                <img src={photo.url} alt="Selected room" />
                {rows.map(
                  ({ box, item }, i) =>
                    box && (
                      <button
                        key={item.id}
                        aria-label={"Review " + item.label}
                        onClick={() => setEdit(item)}
                        className={
                          "marker" + (highlight === item.id ? " linked" : "")
                        }
                        onFocus={() => setHighlight(item.id)}
                        onMouseEnter={() => setHighlight(item.id)}
                        onBlur={() => setHighlight(undefined)}
                        onMouseLeave={() => setHighlight(undefined)}
                        style={{
                          left:
                            "clamp(22px, " +
                            (box.x + box.w / 2) * 100 +
                            "%, 100% - 22px)",
                          top:
                            "clamp(22px, " +
                            (box.y + box.h / 2) * 100 +
                            "%, 100% - 22px)",
                        }}
                      >
                        {i + 1}
                      </button>
                    ),
                )}
              </>
            ) : (
              <>
                <ScanLine size={50} />
                <h2>Photograph your space</h2>
                <p>
                  Keep the whole item in view. Avoid personal documents and
                  faces.
                </p>
              </>
            )}
          </div>
          {!rows.length && (
            <>
              <div className="duo">
                <button
                  className="outline"
                  onClick={() => camera.current?.click()}
                >
                  <Camera />
                  Camera
                </button>
                <button
                  className="outline"
                  onClick={() => file.current?.click()}
                >
                  <ImagePlus />
                  {photo ? "Retake" : "Upload photo"}
                </button>
              </div>
              <input
                hidden
                ref={camera}
                aria-label="Take photo"
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => {
                  choose(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              <input
                hidden
                ref={file}
                aria-label="Image file"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  choose(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </>
          )}
          {photo && rows.length > 0 && (
            <button
              className="back"
              onClick={() => {
                if (confirm("Discard this review and start over?")) {
                  discardPhoto();
                }
              }}
            >
              Retake photo
            </button>
          )}
        </div>
        <form
          className="panel stack"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <h2>{room ? room.name : "Room details"}</h2>
          {!room && (
            <div className="duo">
              <label>
                Room name
                <input
                  required
                  maxLength={80}
                  value={target.name}
                  onChange={(e) =>
                    setTarget({ ...target, name: e.target.value })
                  }
                />
              </label>
              <label>
                Current city
                <input
                  required
                  placeholder="e.g. Seoul"
                  maxLength={80}
                  value={target.city}
                  onChange={(e) =>
                    setTarget({ ...target, city: e.target.value })
                  }
                />
              </label>
            </div>
          )}
          {busy ? (
            <button className="outline" type="button" onClick={cancel}>
              {busy} Cancel
            </button>
          ) : (
            !rows.length && (
              <>
                <p>
                  Scan sends your photo to OpenAI. PocketRoom keeps only
                  confirmed item details in this browser.
                </p>
                <button
                  className="primary"
                  type="button"
                  onClick={() => (photo ? scan() : file.current?.click())}
                >
                  <ScanLine />
                  {photo ? "Scan photo" : "Choose a photo"}
                </button>
              </>
            )
          )}
          {error && (
            <p className="warning" role="alert">
              <TriangleAlert size={18} />
              {error}
            </p>
          )}
          {rows.some(({ item }) => item.source === "scan") && (
            <small>
              Check the suggested items. Tap one to add measurements, or leave
              them blank.
            </small>
          )}
          {rows.map((row, i) => {
            const { item, checked, box, merge } = row;
            const options = matches(item);
            const matched = options.find((m) => m.id === merge);
            const reviewed = reviewedItem(row);
            return (
              <div
                className={
                  "candidate" + (highlight === item.id ? " linked" : "")
                }
                key={item.id}
                onMouseEnter={() => setHighlight(item.id)}
                onMouseLeave={() => setHighlight(undefined)}
                onFocus={() => setHighlight(item.id)}
                onBlur={() => setHighlight(undefined)}
              >
                <div className="line">
                  <input
                    type="checkbox"
                    aria-label={"Include " + item.label}
                    checked={checked}
                    onChange={() => patch(item.id, { checked: !checked })}
                  />
                  <button
                    type="button"
                    className="itemEdit"
                    onClick={() => setEdit(item)}
                  >
                    <Thumb kind={item.kind} />
                    <span>
                      {i + 1}. {item.label}
                      <small>
                        {[
                          kindNames[item.kind],
                          reviewed.location,
                          matched && matchSuffix(matched, options),
                          sizeText(reviewed),
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </small>
                    </span>
                    <PencilLine size={17} />
                  </button>
                </div>
                {rows
                  .slice(0, i)
                  .some(
                    (r) =>
                      r.item.kind === item.kind && overlap(box, r.box) > 0.8,
                  ) && <small>Possible duplicate. Uncheck to exclude.</small>}
                {(options.length > 0 || merge === null) && checked && (
                  <label>
                    Same item?
                    <select
                      value={merge === null ? "pending" : (merge ?? "")}
                      onChange={(e) =>
                        patch(item.id, { merge: e.target.value })
                      }
                    >
                      {merge === null && (
                        <option value="pending" disabled>
                          Choose an action
                        </option>
                      )}
                      <option value="">Add separately</option>
                      {options.map((m) => (
                        <option key={m.id} value={m.id}>
                          Update {m.label} ·{" "}
                          {locationText(m, options) || m.id.slice(-4)}
                        </option>
                      ))}
                    </select>
                    {merge === null && (
                      <small role="alert">
                        The previous match changed. Choose how to save this
                        item.
                      </small>
                    )}
                  </label>
                )}
              </div>
            );
          })}
          <button
            className="outline"
            type="button"
            onClick={() => {
              cancel();
              setEdit(blank());
            }}
          >
            <Plus />
            {rows.length ? "Add missed item" : "Add manually"}
          </button>
          {!room && !rows.length && (
            <button type="button" className="plain center" onClick={useExample}>
              Open example room
            </button>
          )}
          {!!rows.length && (
            <button className="primary" disabled={!canConfirm}>
              <Check />
              Confirm inventory ({count})
            </button>
          )}
        </form>
      </div>
      {edit && (
        <Modal
          title={
            rows.some((r) => r.item.id === edit.id)
              ? "Review item"
              : "Add an item"
          }
          close={() => setEdit(undefined)}
        >
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (!edit.label.trim()) return;
              const row = rows.find((r) => r.item.id === edit.id);
              if (row) {
                const merge =
                  row.merge && !matches(edit).some((i) => i.id === row.merge)
                    ? null
                    : row.merge;
                patch(edit.id, { item: edit, merge });
              } else setRows([...rows, { item: edit, checked: true }]);
              setEdit(undefined);
              setError("");
            }}
          >
            <ItemFields item={edit} set={setEdit} />
            <button className="primary" disabled={!edit.label.trim()}>
              Done
            </button>
          </form>
        </Modal>
      )}
    </>
  );
}
