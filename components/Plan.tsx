import { useRef, useState } from "react";
import {
  Plan,
  Item,
  Room,
  Need,
  Size,
  kindOf,
  needs,
  titles,
  Slot,
  Result,
  evaluateSetup,
  validMeasure,
  statusText,
  uid,
  Saved,
  draft,
} from "@/lib/domain";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Undo2,
  Bookmark,
  MapPin,
  Check,
  Plane,
  Pin,
  Info,
  Plus,
} from "lucide-react";
import { locationText, sizeText } from "@/lib/item-details";
import { deskGuidance } from "@/lib/plan-details";
import { Modal, Dimensions, Toggle, Thumb, deskHint } from "./Common";

export function Scene({
  items,
  results,
  act,
}: {
  items: Item[];
  results?: Result[];
  act?: (n: Need) => void;
}) {
  const shown =
    results ??
    needs
      .filter((n) => items.some((i) => i.kind === kindOf[n]))
      .map((need) => ({ need, status: "own" as const }));
  return (
    <div className="scene" aria-label="Study corner illustration">
      <div className="walls">
        <div className="windowArt" />
        <div className="print" />
        <div className="rug" />
      </div>
      {shown.map(({ need, status }) => {
        const ghost = status !== "own" && status !== "provided";
        const layer = (
          <>
            <img alt="" src={"/" + kindOf[need] + ".png"} />
            {ghost && (
              <span>
                {status === "missing" ? "Needed" : statusText[status]}
              </span>
            )}
            {status === "provided" && <span>Provided</span>}
          </>
        );
        const classes =
          "layer " +
          need +
          " " +
          status +
          (need === "light" &&
          !shown.some(
            (s) =>
              s.need === "surface" && ["provided", "own"].includes(s.status),
          )
            ? " solo"
            : "");
        return act ? (
          <button
            key={need}
            type="button"
            className={classes}
            aria-label={titles[need] + ", " + statusText[status]}
            onClick={() => act(need)}
          >
            {layer}
          </button>
        ) : (
          <div key={need} className={classes}>
            {layer}
          </div>
        );
      })}
    </div>
  );
}
function SlotItem({
  value,
  items,
  change,
  showSize = false,
}: {
  value: Slot;
  items: Item[];
  change: (s: Slot) => void;
  showSize?: boolean;
}) {
  const options = items.filter((i) => i.kind === kindOf[value.need]);
  const selected = options.find((i) => i.id === value.itemId);
  const size = selected && sizeText(selected);
  return (
    <div>
      <div className="slotSelect">
        <label>
          From my room
          <select
            value={value.itemId ?? ""}
            onChange={(e) =>
              change({
                ...value,
                itemId: e.target.value || null,
                pinned: false,
              })
            }
          >
            <option value="">No item selected</option>
            {options.map((i) => (
              <option value={i.id} key={i.id}>
                {i.label}
                {options.length > 1
                  ? " · " + (locationText(i, options) || i.id.slice(-4))
                  : ""}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="icon"
          title="Must bring this item"
          aria-label={"Must bring " + titles[value.need]}
          disabled={!value.itemId}
          aria-pressed={value.pinned}
          onClick={() => change({ ...value, pinned: !value.pinned })}
        >
          <Pin size={19} fill={value.pinned ? "currentColor" : "none"} />
        </button>
      </div>
      {showSize && size && <small className="selectionSize">{size}</small>}
    </div>
  );
}
function flip(p: Plan, n: Need) {
  const list = p.inputs.provided;
  return {
    ...p,
    inputs: {
      ...p.inputs,
      provided: list.includes(n) ? list.filter((k) => k !== n) : [...list, n],
    },
  };
}
function replaceSlot(p: Plan, s: Slot) {
  return { ...p, slots: p.slots.map((k) => (k.need === s.need ? s : k)) };
}
const provision = {
  surface: "Desk or table",
  seat: "Chair",
  light: "Task light",
};
function Space({ p, change }: { p: Plan; change: (v: Plan) => void }) {
  return (
    <>
      <Dimensions
        prefix="Available"
        hint="Measure the narrowest clear width and depth around fixed furniture. Leave unknowns blank."
        value={p.inputs.deskSpace}
        onChange={(s) =>
          change({
            ...p,
            inputs: {
              ...p.inputs,
              deskSpace: { widthCm: s.widthCm, depthCm: s.depthCm },
            },
          })
        }
      />
    </>
  );
}
function Route({ p }: { p: Plan }) {
  return (
    <div className="route">
      <MapPin size={17} />
      {p.room.city}
      <ArrowRight size={17} />
      {p.inputs.city || "New city"}
    </div>
  );
}
export function CopyForm({
  initial,
  submit,
  back,
  rooms,
  items,
}: {
  initial: Plan;
  submit: (v: Plan) => void;
  back: () => void;
  rooms: Room[];
  items: Item[];
}) {
  // Only a submitted setup can replace the preview when navigating Back.
  const [p, change] = useState(initial);
  const [custom, setCustom] = useState(false);
  return (
    <>
      <button className="back" onClick={back}>
        <ChevronLeft />
        My room
      </button>
      <h1>Copy my room</h1>
      <div className="columns">
        <div className="sticky">
          <Route p={p} />
          <Scene items={p.items} />
        </div>
        <form
          className="stack panel"
          onSubmit={(e) => {
            e.preventDefault();
            submit(p);
          }}
        >
          <h2>Your new space</h2>
          {rooms.length > 1 && (
            <label>
              Copy from
              <select
                value={p.room.id}
                onChange={(e) =>
                  change(
                    draft(
                      rooms.find((r) => r.id === e.target.value)!,
                      items.filter((i) => i.roomId === e.target.value),
                      p.sourceRevision,
                    ),
                  )
                }
              >
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} · {r.city}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            Destination city
            <input
              required
              maxLength={80}
              value={p.inputs.city}
              placeholder="e.g. Beppu"
              onChange={(e) =>
                change({ ...p, inputs: { ...p.inputs, city: e.target.value } })
              }
            />
          </label>
          {p.slots.some((x) => x.need === "surface") && (
            <Space p={p} change={change} />
          )}
          <div>
            <h3>Already provided</h3>
            <div className="chips">
              {p.slots.map(({ need }) => (
                <button
                  type="button"
                  key={need}
                  aria-pressed={p.inputs.provided.includes(need)}
                  onClick={() => change(flip(p, need))}
                >
                  {p.inputs.provided.includes(need) ? <Check /> : <Plus />}
                  {provision[need]}
                </button>
              ))}
            </div>
          </div>
          <div className="section">
            <button
              type="button"
              className="line full"
              aria-expanded={custom}
              onClick={() => setCustom(!custom)}
            >
              Study corner · {p.slots.length}{" "}
              {p.slots.length === 1 ? "need" : "needs"}
              <ChevronRight
                size={18}
                style={{ transform: custom ? "rotate(90deg)" : "none" }}
              />
            </button>
            {custom && (
              <div className="stack">
                <small>Choose what you need. Pin items you must bring.</small>
                {needs.map((n) => {
                  const slot = p.slots.find((s) => s.need === n);
                  return (
                    <div key={n}>
                      <label className="check">
                        <input
                          type="checkbox"
                          checked={!!slot}
                          onChange={() => {
                            const chosen = p.items.filter(
                              (i) => i.kind === kindOf[n],
                            );
                            change({
                              ...p,
                              inputs:
                                n === "surface" && slot
                                  ? {
                                      ...p.inputs,
                                      deskSpace: {
                                        widthCm: null,
                                        depthCm: null,
                                      },
                                    }
                                  : p.inputs,
                              slots: slot
                                ? p.slots.filter((k) => k.need !== n)
                                : [
                                    ...p.slots,
                                    {
                                      need: n,
                                      pinned: false,
                                      itemId:
                                        chosen.length === 1
                                          ? chosen[0].id
                                          : null,
                                    },
                                  ],
                            });
                          }}
                        />
                        {titles[n]}
                      </label>
                      {slot && (
                        <SlotItem
                          value={slot}
                          items={p.items}
                          showSize
                          change={(s) => change(replaceSlot(p, s))}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          {p.slots
            .filter((s) => s.need === "light" && s.itemId)
            .map((s) => (
              <Toggle
                key="lamp"
                label="Must bring my lamp"
                checked={s.pinned}
                change={() =>
                  change(replaceSlot(p, { ...s, pinned: !s.pinned }))
                }
              />
            ))}
          <button
            className="primary"
            disabled={!p.inputs.city.trim() || !p.slots.length}
          >
            Preview my new room
            <ArrowRight />
          </button>
        </form>
      </div>
    </>
  );
}
function Bars({ desk, space }: { desk: Size; space: Size }) {
  const axes = [
    { name: "Width", item: desk.widthCm, opening: space.widthCm },
    { name: "Depth", item: desk.depthCm, opening: space.depthCm },
  ];
  // Show the obstructed axis first. Ignore incomplete or invalid form edits.
  const pairs = axes
    .flatMap(({ name, item, opening }) =>
      validMeasure(item) && validMeasure(opening)
        ? [{ name, item, opening }]
        : [],
    )
    .sort((a, b) => Number(b.item > b.opening) - Number(a.item > a.opening));
  if (!pairs.length) return null;
  return (
    <div className="measurements">
      {pairs.map(({ name, item, opening }) => (
        <div key={name} className="bars">
          <b>{name}</b>
          {[item, opening].map((value, i) => (
            <div key={i}>
              {i ? "Opening" : "Desk"}
              <span
                style={{
                  width: (value / Math.max(item, opening)) * 100 + "%",
                  background: !i && item > opening ? "#c8562f" : "",
                }}
              />
              {value} cm
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
function EditNeed({
  n,
  p,
  change,
  close,
}: {
  n: Need;
  p: Plan;
  change: (v: Plan) => void;
  close: () => void;
}) {
  const [edit, set] = useState(p);
  const form = useRef<HTMLFormElement>(null);
  const slot = edit.slots.find((s) => s.need === n)!;
  const item = edit.items.find((i) => i.id === slot.itemId);
  const provided = edit.inputs.provided.includes(n);
  // Validate before hiding inputs. Number fields expose both an intentional
  // blank and an unfinished number ("1e") as "", but only the latter fails
  // native validity.badInput. Keep the user on the field to correct it.
  function switchFields(next: Plan) {
    if (form.current?.reportValidity()) set(next);
  }
  const setSize = (s: Size) =>
    set({
      ...edit,
      items: edit.items.map((i) => (i.id === item?.id ? { ...i, ...s } : i)),
    });
  return (
    <Modal close={close} title={titles[n]}>
      <form
        ref={form}
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          change(edit);
          close();
        }}
      >
        <Toggle
          checked={provided}
          label={"Provided in " + edit.inputs.city}
          change={() => switchFields(flip(edit, n))}
        />
        <SlotItem
          value={slot}
          items={edit.items}
          change={(s) => switchFields(replaceSlot(edit, s))}
        />
        {item && (
          <Toggle
            label="Must bring this item"
            checked={slot.pinned}
            change={() =>
              set(replaceSlot(edit, { ...slot, pinned: !slot.pinned }))
            }
          />
        )}
        {provided && slot.pinned && (
          <p className="warning">
            Turn off one option to resolve this conflict.
          </p>
        )}
        {n === "surface" && !provided && (
          <>
            {item && (
              <Dimensions value={item} hint={deskHint} onChange={setSize} />
            )}
            <Space p={edit} change={set} />
            {item && <Bars desk={item} space={edit.inputs.deskSpace} />}
            <small>Edits apply only to this copy.</small>
          </>
        )}
        {n !== "surface" && (
          <small>
            This plan checks availability only. Confirm clearances and
            compatibility before moving.
          </small>
        )}
        <button className="primary">Apply changes</button>
      </form>
    </Modal>
  );
}
export function Preview({
  p,
  sessionOnly,
  change,
  back,
  save,
  another,
}: {
  p: Plan;
  change: (v: Plan) => void;
  back: () => void;
  save: (v: Saved) => void;
  sessionOnly: boolean;
  another: () => void;
}) {
  const { covered, results } = evaluateSetup(p);
  const guidance = deskGuidance(p, results);
  const [focus, setFocus] = useState<Need>(),
    [old, setOld] = useState<Plan>(),
    [current, setCurrent] = useState(false),
    [saving, setSaving] = useState(false),
    [name, setName] = useState(p.inputs.city + " · " + p.room.name);
  function update(v: Plan) {
    setOld(p);
    change(v);
    setCurrent(false);
  }
  return (
    <>
      <button className="back" onClick={back}>
        <ChevronLeft />
        Edit setup
      </button>
      <div className="line pageTitle">
        <h1>My {p.inputs.city} room</h1>
        <button
          className="back"
          disabled={!old}
          onClick={() => {
            if (old) {
              change(old);
              setOld(undefined);
            }
          }}
        >
          <Undo2 />
          Undo
        </button>
      </div>
      <div className="columns">
        <div className="sticky">
          <div className="seg">
            <button aria-pressed={current} onClick={() => setCurrent(true)}>
              {p.room.city} · Current
            </button>
            <button aria-pressed={!current} onClick={() => setCurrent(false)}>
              {p.inputs.city} · Copy
            </button>
          </div>
          <Scene
            items={p.items}
            results={current ? undefined : results}
            act={current ? undefined : setFocus}
          />
          <small className="center">
            <Info size={15} />
            Illustrative layout · Only desk dimensions are checked
          </small>
        </div>
        <div className="panel stack">
          <div aria-live="polite">
            <h2>
              {covered} of {results.length}{" "}
              {results.length === 1 ? "need" : "needs"} covered
            </h2>
            <div className="meter">
              <div style={{ width: (covered / results.length) * 100 + "%" }} />
            </div>
            {guidance && <small className="fitHint">{guidance}</small>}
          </div>
          {results.map((r) => (
            <button
              key={r.need}
              className="result line"
              onClick={() => setFocus(r.need)}
            >
              <Thumb kind={kindOf[r.need]} />
              <span className="grow">
                <b>{titles[r.need]}</b>
                <small>{r.message}</small>
              </span>
              <span className={"tag " + r.status}>{statusText[r.status]}</span>
              <ChevronRight size={16} />
            </button>
          ))}
          <button className="primary" onClick={() => setSaving(true)}>
            <Bookmark />
            Save a copy
          </button>
          <button className="plain center" onClick={another}>
            <Plane size={17} />
            Copy again from {p.room.city}
          </button>
        </div>
      </div>
      {focus && (
        <EditNeed
          n={focus}
          p={p}
          close={() => setFocus(undefined)}
          change={update}
        />
      )}
      {saving && (
        <Modal title="Save this plan" close={() => setSaving(false)}>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              save({
                ...structuredClone(p),
                id: uid(),
                name: name.trim(),
                created: Date.now(),
              });
            }}
          >
            <label>
              Plan name
              <input
                maxLength={180}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>
            <small>
              {covered < results.length
                ? "This plan still has open needs. "
                : ""}
              {sessionOnly
                ? "Session only · This copy will be lost on reload."
                : "This copy will be stored in this browser if saving succeeds."}
            </small>
            <button className="primary" disabled={!name.trim()}>
              Save plan
            </button>
          </form>
        </Modal>
      )}
    </>
  );
}
