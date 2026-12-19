import { useRef, useEffect, useId, ReactNode } from "react";
import { X, Package, Check } from "lucide-react";
import { Item, Kind, kinds, kindNames, Size } from "@/lib/domain";
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialogBody">
        <div className="line">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Thumb({ kind }: { kind: Kind }) {
  return (
    <span className={"thumb " + kind}>
      {kind === "other" ? (
        <Package />
      ) : (
        <img src={"/" + kind + ".png"} alt="" />
      )}
    </span>
  );
}
export function Dimensions({
  value,
  onChange,
  prefix = "Desk",
  hint,
}: {
  value: Size;
  onChange: (s: Size) => void;
  prefix?: string;
  hint?: string;
}) {
  const hintId = useId();
  return (
    <>
      <div className="duo">
        {(["widthCm", "depthCm"] as const).map((k, i) => (
          <label key={k}>
            {prefix} {i ? "depth" : "width"}
            <span className="unit">
              <input
                type="number"
                inputMode="decimal"
                aria-describedby={hint ? hintId : undefined}
                placeholder="Unknown"
                min={0.1}
                max={2000}
                step={0.1}
                value={value[k] ?? ""}
                onChange={(e) =>
                  onChange({
                    ...value,
                    [k]: e.target.value === "" ? null : Number(e.target.value),
                  })
                }
              />
              <span>cm</span>
            </span>
          </label>
        ))}
      </div>
      {hint && <small id={hintId}>{hint}</small>}
    </>
  );
}
export const deskHint =
  "Measure width from left to right and depth from front to back. Include overhangs. Leave unknowns blank.";

export function ItemFields({
  item,
  set,
}: {
  item: Item;
  set: (i: Item) => void;
}) {
  return (
    <>
      <label>
        Item name
        <input
          required
          maxLength={80}
          value={item.label}
          onChange={(e) => set({ ...item, label: e.target.value })}
          placeholder="e.g. Reading lamp"
        />
      </label>
      <label>
        Category
        <select
          value={item.kind}
          onChange={(e) => set({ ...item, kind: e.target.value as Kind })}
        >
          {kinds.map((k) => (
            <option value={k} key={k}>
              {kindNames[k]}
            </option>
          ))}
        </select>
      </label>
      <label>
        Location
        <input
          maxLength={100}
          value={item.location}
          placeholder="e.g. By the window"
          onChange={(e) => set({ ...item, location: e.target.value })}
        />
      </label>
      <Dimensions
        value={item}
        prefix="Item"
        hint={item.kind === "desk" ? deskHint : undefined}
        onChange={(s) => set({ ...item, ...s })}
      />
    </>
  );
}
export function Toggle({
  label,
  checked,
  change,
}: {
  label: string;
  checked: boolean;
  change: () => void;
}) {
  return (
    <button
      className="toggle line"
      type="button"
      aria-pressed={checked}
      onClick={change}
    >
      {label}
      <span className="switch">{checked && <Check size={15} />}</span>
    </button>
  );
}
