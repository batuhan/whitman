// Whitman's files, workspaces and settings, kept by the functions in sp/server.ts.
// src/api.mjs calls this in place of the Mac app's commands.
import { strToU8, zipSync } from "fflate";
import { createClient, SpacePressError } from "../sp/_generated/client/index.ts";
import type { Session } from "../sp/schema";
import { readFolder } from "../src/workspace/import.mjs";
import { patientFetch, whenFree } from "../src/workspace/retry.mjs";

const { actions } = createClient({ wordpress: true, fetch: patientFetch });
const page = document.getElementById("whitman");

// The Interactivity API manages the region the page's markup is in and can undo
// what React renders there. Give the editor an element of its own beside it.
const root = document.createElement("div");
root.id = "root";
document.body.append(root);
document.querySelector<HTMLElement>(".wp-site-blocks")?.style.setProperty("display", "none");

const { compare } = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

// The version of each workspace this window has seen. One that moves on by
// exactly this window's own change has nothing new to load.
const seen = new Map<string, number>();
async function change<T extends { version: number | null }>(id: string, send: () => Promise<T>): Promise<T> {
  const result = await whenFree(send);
  if (result.version !== null && seen.get(id) === result.version - 1) seen.set(id, result.version);
  return result;
}

type Library = Awaited<ReturnType<typeof actions.openLibrary>>;
const describe = ({ workspaces, main, theme, topToolbar }: Library) => ({
  folders: workspaces.map(({ id, name, session }) => ({ id: String(id), root: name, session })),
  main: main === null ? null : String(main),
  theme,
  topToolbar,
});

async function listFolder(id: string) {
  const { name, version, folders, notes } = await actions.listNotes({ workspace: Number(id) });
  if (!seen.has(id)) seen.set(id, version);
  return {
    id, name, prefix: "",
    files: notes.map((note) => note.path).sort(compare),
    directories: folders.sort(compare),
    // As on the Mac, reserve one extra result for the pinned daily note.
    recent: notes.sort((a, b) => b.editedAt.localeCompare(a.editedAt) || compare(a.path, b.path))
      .slice(0, 9).map((note) => note.path),
  };
}

const batchBytes = 1024 * 1024;

/** Create a workspace from the Markdown files of a folder on this computer. */
async function importFolder(files: File[]) {
  const { name, notes, skipped } = await readFolder(files);
  if (!notes.length) throw new Error("That folder has no Markdown files.");
  const { id } = await actions.createWorkspace({ name });
  try {
    for (let start = 0; start < notes.length;) {
      let end = start;
      let bytes = 0;
      do bytes += notes[end++].text.length;
      while (end < notes.length && end - start < 50 && bytes + notes[end].text.length < batchBytes);
      const batch = notes.slice(start, end);
      await whenFree(() => actions.importNotes({ workspace: id, notes: batch }));
      start = end;
    }
  } catch (error) {
    await actions.deleteWorkspace({ workspace: id }).catch(() => {});
    throw error;
  }
  return { workspace: await listFolder(String(id)), skipped };
}

/** Save the workspace as a ZIP of the same Markdown files and folders. */
async function download(id: string) {
  const { name, files, directories } = await listFolder(id);
  const entries: Record<string, Uint8Array> = {};
  for (const path of directories) entries[name + "/" + path] = new Uint8Array();
  for (let start = 0; start < files.length; start += 4) {
    await Promise.all(files.slice(start, start + 4).map(async (path) => {
      entries[name + "/" + path] = strToU8((await actions.readNote({ workspace: Number(id), path })).text);
    }));
  }
  const url = URL.createObjectURL(new Blob([zipSync(entries) as Uint8Array<ArrayBuffer>], { type: "application/zip" }));
  Object.assign(document.createElement("a"), { href: url, download: name + ".zip" }).click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function watchFolder(id: string, check: () => void, onError: (error: Error) => void) {
  let timer: ReturnType<typeof setTimeout>;
  let stopped = false;
  let asking = false;
  async function poll() {
    if (stopped || asking || document.hidden) return;
    clearTimeout(timer);
    asking = true;
    try {
      const { version } = await actions.workspaceVersion({ workspace: Number(id) });
      if (!stopped && version > (seen.get(id) ?? -1)) {
        seen.set(id, version);
        check();
      }
    } catch (error) {
      // A lost connection comes back by itself. A lost session or workspace doesn't.
      if (!stopped && error instanceof SpacePressError && [401, 403, 404, 409].includes(error.status)) {
        stopped = true;
        onError(error.status === 404 ? error : new Error("You’re signed out. Copy any unsaved text, then reload to sign in."));
      }
    } finally {
      asking = false;
      if (!stopped) timer = setTimeout(poll, 5000);
    }
  }
  timer = setTimeout(poll, 5000);
  window.addEventListener("focus", poll);
  document.addEventListener("visibilitychange", poll);
  return () => {
    stopped = true;
    clearTimeout(timer);
    window.removeEventListener("focus", poll);
    document.removeEventListener("visibilitychange", poll);
  };
}

const at = (folder: string) => ({ workspace: Number(folder) });

const space = {
  user: page?.dataset.user ?? "",
  // WordPress asks for confirmation, then ends the session.
  signOut: "/wp-login.php?action=logout",
  listFolder, importFolder, download, watchFolder,
  createItem: (id: string, path: string) => change(id, () => actions.createNote({ ...at(id), path: path.normalize() })),
  openDaily: (id: string, path: string) => change(id, () => actions.openDailyNote({ ...at(id), path: path.normalize() })),
  readFile: (id: string, path: string) => actions.readNote({ ...at(id), path }),
  saveFile: (id: string, path: string, revision: string, text: string) =>
    change(id, () => actions.saveNote({ ...at(id), path, revision, text })),
  moveFile: (id: string, path: string, target: string, revision: string) =>
    change(id, () => actions.moveNote({ ...at(id), path, target: target.normalize(), revision })),
  trashFile: (id: string, path: string, revision: string) => change(id, () => actions.trashNote({ ...at(id), path, revision })),
  restoreFile: (id: string, token: string) => change(id, () => actions.restoreNote({ ...at(id), token })),
  listTrash: (id: string) => actions.listTrash(at(id)),
  createWorkspace: async (name: string) => listFolder(String((await actions.createWorkspace({ name })).id)),
  workspaces: async () => describe(await whenFree(() => actions.openLibrary({}))),
  changeWorkspace: async (id: string, remove: boolean) =>
    describe(await (remove ? actions.deleteWorkspace(at(id)) : actions.setMainWorkspace(at(id)))),
  deletedWorkspaces: () => actions.listDeletedWorkspaces({}),
  restoreWorkspace: async (id: number) => describe(await actions.restoreWorkspace({ workspace: id })),
  setAppearance: (theme: "light" | "dark" | undefined, topToolbar: boolean) => actions.setAppearance({ theme, topToolbar }),
  remember: (id: string, session: Session) => actions.rememberSession({ ...at(id), session }),
};
export type Space = typeof space;

declare global {
  interface Window { whitmanSpace?: Space }
}
window.whitmanSpace = space;
