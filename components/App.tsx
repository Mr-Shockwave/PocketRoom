"use client";
import { useEffect, useRef, useState } from "react";
import {
  House,
  ArrowRightLeft,
  Bookmark,
  Camera,
  Search,
  MapPin,
  Plus,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Check,
  Settings2,
  Trash2,
  Pencil,
  ScanLine,
  Box,
  Ellipsis,
  LockKeyhole,
  RotateCcw,
} from "lucide-react";
import {
  Item,
  Room,
  uid,
  planSchema,
  savedForReview,
  Workspace,
  draft,
  example,
  empty,
  Plan,
  blank,
  evaluateSetup,
  kindNames,
  Saved,
} from "@/lib/domain";
import { readWorkspace, saveWorkspace } from "@/lib/storage";
import { itemDetails } from "@/lib/item-details";
import { deskOutcome } from "@/lib/plan-details";
import { ItemFields, Modal, Thumb } from "./Common";
import ComparePlans from "./ComparePlans";
import Scan from "./Scan";
import { CopyForm, Preview, Scene } from "./Plan";

const init = {
  ...empty,
  active: example.room.id,
  rooms: [example.room],
  items: example.items,
};
const nav = [
  ["/room", "My room", House],
  ["/copy", "Copy room", ArrowRightLeft],
  ["/plans", "Saved", Bookmark],
] as const;
function activeRoom(db: Workspace) {
  return db.rooms.find((r) => r.id === db.active) ?? db.rooms[0];
}
function startPlan(db: Workspace) {
  const room = activeRoom(db);
  return room
    ? draft(
        room,
        db.items.filter((i) => i.roomId === room.id),
        db.revision,
      )
    : undefined;
}
function pathNow() {
  return location.pathname === "/" ? "/room" : location.pathname;
}
export default function App() {
  const [db, setDb] = useState<Workspace>(empty),
    [loaded, setLoaded] = useState(false),
    [path, setPath] = useState("/room"),
    [storageError, setStorageError] = useState<string>();
  const [plan, setPlan] = useState<Plan>(),
    [modal, show] = useState(""),
    [edit, setEdit] = useState<Item>(),
    [roomEdit, setRoomEdit] = useState<Room>(),
    [query, setQuery] = useState(""),
    [notice, tell] = useState("");
  const dbRef = useRef(db),
    // Undefined blocks persistence. Only a successful read of an absent
    // record enables the first write (null). An empty saved room has a revision.
    predecessor = useRef<number | null | undefined>(undefined),
    queue = useRef(Promise.resolve()),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const room = activeRoom(db),
    items = db.items.filter((i) => i.roomId === room?.id),
    isSample = room?.id === example.room.id;
  function restore(work: Workspace, url: string) {
    const saved = work.plans.find((p) => "/plans/" + p.id === url);
    if (saved) setPlan(savedForReview(structuredClone(saved)));
    else if (url === "/copy" || url === "/preview") setPlan(startPlan(work));
    setPath(
      url === "/preview"
        ? "/copy"
        : url.startsWith("/plans/") && !saved
          ? "/plans"
          : url,
    );
    setLoaded(true);
  }
  useEffect(() => {
    let valid = true;
    async function load() {
      let work: Workspace | undefined;
      try {
        work = await readWorkspace();
        if (!valid) return;
        predecessor.current = work?.revision ?? null;
      } catch {
        if (!valid) return;
        predecessor.current = undefined;
        setStorageError("Saved rooms could not be read.");
      }
      const start = work ?? init;
      dbRef.current = start;
      setDb(start);
      restore(start, pathNow());
    }
    void load();
    const pop = () => {
      show("");
      setEdit(undefined);
      setRoomEdit(undefined);
      const url = pathNow();
      if (url.startsWith("/plans/")) restore(dbRef.current, url);
      else {
        setPath(url);
        if (url === "/copy" || url === "/preview")
          setPlan((x) => x ?? startPlan(dbRef.current));
      }
    };
    window.addEventListener("popstate", pop);
    return () => {
      valid = false;
      window.removeEventListener("popstate", pop);
    };
  }, []);
  function notify(msg: string) {
    clearTimeout(timer.current);
    tell(msg);
    timer.current = setTimeout(() => tell(""), 2450);
  }
  function persist(changes: Partial<Workspace>, msg = "") {
    const next = {
      ...dbRef.current,
      ...changes,
      revision: dbRef.current.revision + 1,
    };
    dbRef.current = next;
    tell("");
    setDb(next);
    if (predecessor.current === undefined) return queue.current;
    queue.current = queue.current.then(async () => {
      // A previous operation in this queue may have failed since enqueue.
      if (predecessor.current === undefined) return;
      try {
        if (!(await saveWorkspace(next, predecessor.current))) {
          predecessor.current = undefined;
          setStorageError("Saved rooms changed in another tab.");
          notify("Session only · Another tab saved changes");
          return;
        }
        predecessor.current = next.revision;
        if (msg && next === dbRef.current) notify(msg);
      } catch {
        predecessor.current = undefined;
        setStorageError("This browser could not save your changes.");
        notify("Session only · Changes were not saved");
      }
    });
    return queue.current;
  }
  function go(url: string) {
    if (url === "/copy" && !activeRoom(dbRef.current)) url = "/room/scan";
    if (url !== pathNow()) window.history.pushState(null, "", url);
    setPath(url);
    show("");
    setEdit(undefined);
    setRoomEdit(undefined);
    setQuery("");
    window.scrollTo(0, 0);
  }
  function copy() {
    setPlan(startPlan(dbRef.current));
    go("/copy");
  }
  function switchRoom(id: string) {
    persist({ active: id });
    go("/room");
  }
  async function add(r: Room, added: Item[]) {
    await persist(
      {
        active: r.id,
        rooms: db.rooms.some((x) => x.id === r.id)
          ? db.rooms
          : [...db.rooms, r],
        items: [
          ...db.items.filter((i) => !added.some((a) => a.id === i.id)),
          ...added,
        ],
      },
      "Inventory updated",
    );
    go("/room");
  }
  function remove() {
    if (
      edit &&
      confirm(
        "Remove " +
          edit.label +
          " from this room? Saved copies will stay unchanged.",
      )
    ) {
      persist(
        { items: db.items.filter((i) => i.id !== edit.id) },
        "Item removed",
      );
      setEdit(undefined);
    }
  }
  function open(p: Saved) {
    setPlan(structuredClone(p));
    go("/plans/" + p.id);
  }
  const isReview = path === "/preview" || path.startsWith("/plans/");
  const savedPlans = path === "/plans" ? db.plans.map(savedForReview) : [];
  const filtered = items.filter((i) =>
    [i.label, kindNames[i.kind], i.location, room?.name]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const tabs = nav.map(([href, label, Icon]) => (
    <button
      key={href}
      aria-current={
        (
          href === "/room"
            ? path.startsWith("/room")
            : href === "/copy"
              ? path === "/copy" || path === "/preview"
              : path.startsWith("/plans")
        )
          ? "page"
          : undefined
      }
      onClick={() => (href === "/copy" ? copy() : go(href))}
    >
      <Icon />
      {label}
    </button>
  ));
  if (!loaded) return <main className="loading">PocketRoom</main>;
  return (
    <>
      <header>
        <div className="head">
          <button className="brand" onClick={() => go("/room")}>
            <img src="/mark.svg" alt="" />
            PocketRoom
          </button>
          <nav>{tabs}</nav>
          <button
            className="avatar"
            aria-label="Room settings"
            onClick={() => show("settings")}
          >
            M
          </button>
        </div>
      </header>
      <main>
        {storageError && (
          <p role="alert" className="warning">
            Session only · {storageError} Keep this tab open and check saved
            rooms in a new tab. Reloading will discard unsaved changes.
          </p>
        )}
        {path.startsWith("/room/scan") ? (
          <Scan
            key={path}
            workspace={db}
            room={path.endsWith("/add") ? room : undefined}
            back={() => go("/room")}
            useExample={() => {
              if (!db.rooms.some((r) => r.id === "seoul"))
                persist({
                  rooms: [...db.rooms, example.room],
                  items: [...db.items, ...example.items],
                  active: "seoul",
                });
              switchRoom("seoul");
            }}
            done={add}
          />
        ) : path === "/copy" && plan ? (
          <CopyForm
            initial={plan}
            rooms={db.rooms}
            items={db.items}
            back={() => go("/room")}
            submit={(setup) => {
              const parsed = planSchema.safeParse(setup);
              if (!parsed.success) return;
              setPlan(parsed.data);
              go("/preview");
            }}
          />
        ) : isReview && plan && planSchema.safeParse(plan).success ? (
          <Preview
            key={path}
            sessionOnly={!!storageError}
            p={plan}
            change={setPlan}
            back={() => go("/copy")}
            another={() => {
              setPlan(startPlan({ ...dbRef.current, active: plan.room.id }));
              go("/copy");
            }}
            save={async (p) => {
              if (!planSchema.safeParse(p).success) return;
              await persist({ plans: [p, ...db.plans] }, "Plan saved");
              go("/plans");
            }}
          />
        ) : path === "/plans" ? (
          <>
            <div className="pageTitle line">
              <h1>Saved plans</h1>
              <button className="outline" onClick={copy}>
                <Plus />
                New plan
              </button>
            </div>
            {!db.plans.length ? (
              <div className="empty panel">
                <Bookmark />
                <h2>No saved plans yet</h2>
                <p>Copy your room to see what fits in your next home.</p>
                <button className="primary" onClick={copy}>
                  Copy my room
                  <ArrowRight />
                </button>
              </div>
            ) : (
              <div className="plans">
                {savedPlans.map((p) => {
                  const { covered, results } = evaluateSetup(p);
                  const outcome = deskOutcome(p, results);
                  return (
                    <article className="panel" key={p.id}>
                      <button className="cardLink" onClick={() => open(p)}>
                        <Scene results={results} items={p.items} />
                        <h2>{p.name}</h2>
                        <p>
                          {p.room.city} → {p.inputs.city} · {covered} of{" "}
                          {results.length}{" "}
                          {results.length === 1 ? "need" : "needs"} covered
                        </p>
                        {outcome && (
                          <small className="deskOutcome">{outcome}</small>
                        )}
                      </button>
                      <div className="line">
                        <button className="plain" onClick={() => open(p)}>
                          Open plan <ArrowRight size={16} />
                        </button>
                        {db.plans.length > 1 && (
                          <button
                            className="plain"
                            onClick={() => show("compare-" + p.id)}
                          >
                            Compare
                          </button>
                        )}
                        <button
                          className="icon"
                          aria-label={"Delete " + p.name}
                          onClick={() => {
                            if (confirm("Delete this saved plan?"))
                              persist(
                                {
                                  plans: db.plans.filter((x) => x.id !== p.id),
                                },
                                "Plan removed",
                              );
                          }}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                      {modal === "compare-" + p.id && (
                        <ComparePlans
                          first={p}
                          plans={savedPlans}
                          close={() => show("")}
                        />
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </>
        ) : !room ? (
          <div className="panel empty">
            <House />
            <h1>My room</h1>
            <button className="primary" onClick={() => go("/room/scan")}>
              Create a room
            </button>
            <button
              className="plain"
              onClick={() => {
                persist({ ...init, plans: db.plans });
                go("/room");
              }}
            >
              Try an example
            </button>
          </div>
        ) : (
          <>
            <div className="pageTitle line">
              <div>
                <h1>My room</h1>
                <button className="location" onClick={() => show("rooms")}>
                  <MapPin />
                  {room.city}
                  {isSample && room.city === "Seoul" ? ", South Korea" : ""}
                  <ChevronDown />
                </button>
              </div>
              <button
                className="outline scanBtn"
                onClick={() => go("/room/scan")}
              >
                <ScanLine />
                Scan room
              </button>
            </div>
            <div className="columns home">
              <div>
                {isSample ? (
                  <div className="hero">
                    <img
                      src="/study.png"
                      alt="Sunlit example study corner in Seoul"
                    />
                    <span className="example">Example room</span>
                    {example.items.map((i) => {
                      const found = items.find(
                        (x) => x.id === i.id && x.kind === i.kind,
                      );
                      return (
                        found && (
                          <button
                            className={"hotspot " + i.kind}
                            key={i.id}
                            onClick={() => setEdit(found)}
                          >
                            <i />
                            {found.label === i.label
                              ? {
                                  desk: "Desk",
                                  lamp: "Lamp",
                                  chair: "Chair",
                                  other: "Item",
                                }[i.kind]
                              : found.label}
                          </button>
                        )
                      );
                    })}
                  </div>
                ) : (
                  <Scene items={items} />
                )}
                <div className="under line">
                  <button className="plain" onClick={() => setRoomEdit(room)}>
                    <House size={17} />
                    {room.name}
                    <Pencil size={14} />
                  </button>
                  <button
                    className="plain"
                    onClick={() => go("/room/scan/add")}
                  >
                    <Camera size={18} />
                    Add photo
                  </button>
                </div>
              </div>
              <div className="panel inventory">
                <div className="line">
                  <h2>
                    Inventory <span className="count">{items.length}</span>
                  </h2>
                  <button
                    className="icon"
                    aria-label="Inventory options"
                    onClick={() => show("settings")}
                  >
                    <Ellipsis />
                  </button>
                </div>
                <label className="search">
                  <Search />
                  <input
                    type="search"
                    aria-label="Search inventory"
                    placeholder="Search items or locations"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                <div className="itemlist">
                  {filtered.map((i) => (
                    <button
                      className="inventoryItem"
                      key={i.id}
                      onClick={() => setEdit(i)}
                    >
                      <Thumb kind={i.kind} />
                      <span className="grow">
                        <b>{i.label}</b>
                        <small>{itemDetails(i, items)}</small>
                      </span>
                      <ChevronRight size={19} />
                    </button>
                  ))}
                  {!filtered.length && (
                    <p>
                      {query
                        ? "No matches. Try a different name or location."
                        : "Add your first item to get started."}
                    </p>
                  )}
                </div>
                <button
                  className="add"
                  onClick={() => setEdit({ ...blank(), roomId: room.id })}
                >
                  <Plus size={18} />
                  Add item
                </button>
                <button className="primary" onClick={copy}>
                  Copy my room <ArrowRight />
                </button>
              </div>
            </div>
          </>
        )}
      </main>
      <nav className="mobile">{tabs}</nav>
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
      {modal === "rooms" && (
        <Modal title="My rooms" close={() => show("")}>
          <div className="stack">
            {db.rooms.map((r) => (
              <button
                className="line rowlink"
                key={r.id}
                onClick={() => switchRoom(r.id)}
              >
                {r.name} · {r.city}
                {r.id === room?.id && <Check />}
              </button>
            ))}
            <button className="primary" onClick={() => go("/room/scan")}>
              <Plus />
              New room
            </button>
          </div>
        </Modal>
      )}
      {modal === "settings" && (
        <Modal title="Room settings" close={() => show("")}>
          <div className="stack">
            <small className="center">
              <LockKeyhole size={16} />
              {storageError
                ? "Session only · Changes stay in this tab until reload."
                : "Inventory and plans stay in this browser."}
            </small>
            {room && (
              <button
                className="rowlink"
                onClick={() => {
                  show("");
                  setRoomEdit(room);
                }}
              >
                <Settings2 />
                Edit room details
              </button>
            )}
            <button className="rowlink" onClick={() => show("rooms")}>
              <Box />
              Switch rooms
            </button>
            <button
              className="rowlink"
              onClick={() => {
                if (
                  confirm(
                    "Restore the example items? Other rooms and saved plans will stay unchanged.",
                  )
                ) {
                  persist({
                    rooms: [
                      ...db.rooms.filter((r) => r.id !== "seoul"),
                      example.room,
                    ],
                    items: [
                      ...db.items.flatMap((i) => {
                        if (!example.items.some((sample) => sample.id === i.id))
                          return [i];
                        if (
                          i.roomId === example.room.id &&
                          i.source === "example"
                        )
                          return [];
                        // Reserve the original IDs for the three example hotspots.
                        return [{ ...i, id: uid() }];
                      }),
                      ...example.items,
                    ],
                    active: "seoul",
                  });
                  go("/room");
                }
              }}
            >
              <RotateCcw />
              Reset example room
            </button>
            <button
              className="rowlink danger"
              onClick={() => {
                if (
                  confirm(
                    storageError
                      ? "Clear this tab’s temporary rooms and plans? Stored data will stay unchanged."
                      : "Permanently clear every room and saved plan in this browser?",
                  )
                ) {
                  persist(empty);
                  setPlan(undefined);
                  go("/room");
                }
              }}
            >
              <Trash2 />
              {storageError ? "Clear this session" : "Clear local data"}
            </button>
          </div>
        </Modal>
      )}
      {roomEdit && (
        <Modal title="Room details" close={() => setRoomEdit(undefined)}>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              persist(
                {
                  rooms: db.rooms.map((r) =>
                    r.id === roomEdit.id
                      ? {
                          ...roomEdit,
                          name: roomEdit.name.trim(),
                          city: roomEdit.city.trim(),
                        }
                      : r,
                  ),
                },
                "Room updated",
              );
              setRoomEdit(undefined);
            }}
          >
            <label>
              Room name
              <input
                maxLength={80}
                required
                value={roomEdit.name}
                onChange={(e) =>
                  setRoomEdit({ ...roomEdit, name: e.target.value })
                }
              />
            </label>
            <label>
              Current city
              <input
                maxLength={80}
                required
                value={roomEdit.city}
                onChange={(e) =>
                  setRoomEdit({ ...roomEdit, city: e.target.value })
                }
              />
            </label>
            <button
              className="primary"
              disabled={!roomEdit.city.trim() || !roomEdit.name.trim()}
            >
              Save details
            </button>
          </form>
        </Modal>
      )}
      {edit && (
        <Modal
          title={
            items.some((i) => i.id === edit.id) ? "Item details" : "Add item"
          }
          close={() => setEdit(undefined)}
        >
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              persist(
                {
                  items: db.items.some((i) => i.id === edit.id)
                    ? db.items.map((i) => (i.id === edit.id ? edit : i))
                    : [...db.items, edit],
                },
                "Inventory updated",
              );
              setEdit(undefined);
              setQuery("");
            }}
          >
            <ItemFields item={edit} set={setEdit} />
            {db.rooms.length > 1 && (
              <label>
                Room
                <select
                  value={edit.roomId}
                  onChange={(e) => setEdit({ ...edit, roomId: e.target.value })}
                >
                  {db.rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} · {r.city}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <button disabled={!edit.label.trim()} className="primary">
              Save item
            </button>
            {items.some((i) => i.id === edit.id) && (
              <button
                type="button"
                className="plain danger center"
                onClick={remove}
              >
                <Trash2 size={16} />
                Remove item
              </button>
            )}
          </form>
        </Modal>
      )}
    </>
  );
}
