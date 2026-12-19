import { openDB } from "idb";
import { Workspace, empty } from "./domain";
const connect = () =>
  openDB("pocketroom", 1, {
    upgrade(db) {
      db.createObjectStore("storage");
    },
  });
export async function readWorkspace(): Promise<Workspace> {
  const db = await connect();
  try {
    return (await db.get("storage", "workspace")) ?? empty;
  } finally {
    db.close();
  }
}
export async function saveWorkspace(next: Workspace) {
  const db = await connect();
  try {
    await db.put("storage", next, "workspace");
  } finally {
    db.close();
  }
}
