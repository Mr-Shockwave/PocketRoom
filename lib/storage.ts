import { openDB } from "idb";
import { Workspace } from "./domain";
const connect = () =>
  openDB("pocketroom", 1, {
    upgrade(db) {
      db.createObjectStore("storage");
    },
  });
export async function readWorkspace(): Promise<Workspace | undefined> {
  const db = await connect();
  try {
    const work: Workspace | undefined = await db.get("storage", "workspace");
    if (work !== undefined && !Number.isSafeInteger(work.revision))
      throw Error("Invalid workspace revision");
    return work;
  } finally {
    db.close();
  }
}
// The workspace revision also advances on reset and clear. Keep the empty
// record so a stale tab cannot mistake a clear for a never-used database.
export async function saveWorkspace(next: Workspace, expected: number | null) {
  const db = await connect();
  try {
    const tx = db.transaction("storage", "readwrite");
    try {
      const current: Workspace | undefined = await tx.store.get("workspace");
      const matches =
        expected === null
          ? current === undefined
          : current?.revision === expected;
      if (matches) await tx.store.put(next, "workspace");
      await tx.done;
      return matches;
    } catch (error) {
      // A failed request can also reject the transaction completion promise.
      await tx.done.catch(() => {});
      throw error;
    }
  } finally {
    db.close();
  }
}
