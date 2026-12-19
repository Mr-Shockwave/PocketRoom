import { useState } from "react";
import { Saved, titles } from "@/lib/domain";
import { comparePlans } from "@/lib/plan-details";
import { Modal } from "./Common";

export default function ComparePlans({
  first,
  plans,
  close,
}: {
  first: Saved;
  plans: Saved[];
  close: () => void;
}) {
  const others = plans.filter((p) => p.id !== first.id);
  const [otherId, setOtherId] = useState(others[0].id);
  const second = others.find((p) => p.id === otherId)!;
  const name = (plan: Saved) =>
    plans.some((p) => p.id !== plan.id && p.name === plan.name)
      ? plan.name + " · #" + plan.id.slice(-4)
      : plan.name;

  return (
    <Modal title="Compare plans" close={close}>
      <div className="stack comparison">
        <div>
          <b>{name(first)}</b>
          <small>
            {first.room.name} · {first.room.city} → {first.inputs.city}
          </small>
        </div>
        <label>
          Compare with
          <select value={otherId} onChange={(e) => setOtherId(e.target.value)}>
            {others.map((p) => (
              <option key={p.id} value={p.id}>
                {name(p)}
              </option>
            ))}
          </select>
          <small>
            {second.room.name} · {second.room.city} → {second.inputs.city}
          </small>
        </label>
        {comparePlans(first, second).map(({ need, different, versions }) => (
          <section key={need}>
            <div className="line">
              <h3>{titles[need]}</h3>
              <small>{different ? "Different" : "Same"}</small>
            </div>
            {versions.map((v) => (
              <div key={v.plan.id}>
                <small>{name(v.plan)}</small>
                <b>{v.outcome}</b>
                {v.detail && <small>{v.detail}</small>}
              </div>
            ))}
          </section>
        ))}
      </div>
    </Modal>
  );
}
