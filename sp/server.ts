import { createHash, randomUUID } from "node:crypto";
import { mutation, query, type Db, type InferSelectModel, type ReadOnlyDb, type User } from "spacepress";
import { HttpError } from "spacepress/server";
import { items, type Session } from "./schema";

const MAX_BYTES = 1024 * 1024;
const MARKDOWN = /\.(md|markdown)$/i;
const WELCOME = `# Welcome to Whitman

Your notes are Markdown, and only you can open them.

- Type \`/\` to insert a block.
- Type \`[[\` to link another note.
- Press ⌘K or Ctrl+K to find a note or run a command.
`;

const sha256 = (text: string) => createHash("sha256").update(text).digest("hex") as string;
const keyOf = (path: string) => sha256(path.toLowerCase());
const now = () => new Date().toISOString();

function validPath(path: string): boolean {
  const folder = path.endsWith("/");
  if (path.length > 1024 || (!folder && !MARKDOWN.test(path))) return false;
  const parts = (folder ? path.slice(0, -1) : path).split("/");
  return parts.every((part) =>
    part.trim() !== "" && !part.startsWith(".") && part.toLowerCase() !== "node_modules" && !/[\\:\x00-\x1f]/.test(part));
}

function requirePath(path: string): void {
  if (!validPath(path)) {
    throw new HttpError(400, "invalid_path", "Choose a Markdown file or folder inside the workspace.");
  }
}

function requireSize(text: string): void {
  if (Buffer.byteLength(text) > MAX_BYTES) {
    throw new HttpError(413, "too_large", "The note exceeds 1 MiB. Shorten it to save.");
  }
}

const parentOf = (path: string) => {
  const name = path.endsWith("/") ? path.slice(0, -1) : path;
  return name.slice(0, name.lastIndexOf("/") + 1);
};

/** "A/B/c.md" gives "A/" and "A/B/". */
function parentsOf(path: string): string[] {
  const parents: string[] = [];
  let parent = parentOf(path);
  while (parent !== "") {
    parents.unshift(parent);
    parent = parentOf(parent);
  }
  return parents;
}

/** The signed-in person's own workspace. Someone else's doesn't exist for them. */
async function ownWorkspace(db: ReadOnlyDb, user: User | null, id: number) {
  const workspace = user ? await db.system.workspaces.get({ id, ownerId: user.id }) : null;
  if (!workspace) throw new HttpError(404, "not_found", "This workspace is no longer available.");
  return workspace;
}

/**
 * Every change to a workspace's files starts here. The empty update locks the
 * workspace's row until the mutation commits and returns it as it is now.
 *
 * MySQL fixes what the transaction's other reads see before that lock is held.
 * If a change was committed in between, they would miss it and this mutation
 * could overwrite it. Every change raises the version, so compare the two and
 * refuse. The caller sends the request again (src/workspace/retry.mjs).
 */
async function lockWorkspace(db: Db, user: User | null, id: number): Promise<number> {
  const seen = await ownWorkspace(db, user, id);
  const locked = await db.system.workspaces.update(id, {});
  if (locked.version !== seen.version) {
    throw new HttpError(503, "busy", "This workspace is being changed in another window. Try again.");
  }
  const next = await db.system.workspaces.update(id, { version: locked.version + 1 });
  return next.version;
}

/** Every file and folder, without the text. */
async function entriesOf(db: ReadOnlyDb, workspace: number) {
  return await db.system.items.list({
    where: { workspace },
    columns: { id: true, path: true, revision: true, editedAt: true },
  });
}
type Entry = Pick<InferSelectModel<typeof items>, "id" | "path" | "revision" | "editedAt">;

/** A folder exists while it has a row of its own or anything in it. */
function foldersOf(entries: Entry[]): string[] {
  const folders: string[] = [];
  for (const { path } of entries) {
    const chain = parentsOf(path);
    if (path.endsWith("/")) chain.push(path);
    for (const folder of chain) {
      if (!folders.includes(folder)) folders.push(folder);
    }
  }
  return folders;
}

/** One file, or a folder with everything in it. */
const within = (entries: Entry[], path: string) =>
  entries.filter((entry) => entry.path === path || (path.endsWith("/") && entry.path.startsWith(path)));

const folderRevision = (entries: Entry[]) =>
  sha256(entries.map((entry) => `${entry.id}:${entry.revision}:${entry.path}`).sort().join("\n"));

async function noteAt(db: ReadOnlyDb, workspace: number, path: string) {
  requirePath(path);
  const note = await db.system.items.get({ workspace, pathKey: keyOf(path) });
  if (!note || note.path !== path) {
    throw new HttpError(404, "not_found", "The file is missing. Restore it or choose another file.");
  }
  return note;
}

const nameKey = (path: string) => path.replace(/\/$/, "").toLowerCase();

/** `moving` is the path being renamed, which may keep its name in another case. */
function requireFree(entries: Entry[], path: string, moving: string | null = null): void {
  const taken = [...entries.map((entry) => entry.path), ...foldersOf(entries)].some((other) =>
    nameKey(other) === nameKey(path) && other !== moving);
  if (taken) throw new HttpError(409, "exists", "That name already exists. Choose another name.");
}

function requireParent(entries: Entry[], path: string): void {
  const parent = parentOf(path);
  if (parent !== "" && !foldersOf(entries).includes(parent)) {
    throw new HttpError(400, "no_folder", "Check the path and choose an existing subfolder.");
  }
}

async function addItem(db: Db, workspace: number, path: string, text: string) {
  return await db.system.items.create({ workspace, path, pathKey: keyOf(path), text, editedAt: now() });
}

/** What moving or deleting expects to find, checked while the workspace is locked. */
async function affectedBy(db: Db, workspace: number, path: string, revision: string) {
  requirePath(path);
  const entries = await entriesOf(db, workspace);
  const affected = within(entries, path);
  const first = affected[0];
  if (!first) {
    throw new HttpError(404, "not_found", "The file is missing. Restore it or choose another file.");
  }
  const current = path.endsWith("/") ? folderRevision(affected) : String(first.revision);
  if (current !== revision) {
    throw new HttpError(409, "changed", "The item changed in another window. Review the latest version and try again.");
  }
  return { entries, affected };
}

async function libraryOf(db: ReadOnlyDb, ownerId: number) {
  const settings = await db.system.preferences.get({ ownerId });
  const workspaces = await db.system.workspaces.list({
    where: { ownerId },
    orderBy: { id: "asc" },
    columns: { id: true, name: true, session: true },
  });
  const main = workspaces.find((workspace) => workspace.id === settings?.main) ?? workspaces[0] ?? null;
  return {
    workspaces,
    main: main?.id ?? null,
    theme: settings?.theme ?? null,
    topToolbar: settings?.topToolbar ?? false,
  };
}

function requireUser(user: User | null): User {
  if (!user) throw new HttpError(401, "unauthenticated", "Sign in to open your notes.");
  return user;
}

async function addWorkspace(db: Db, ownerId: number, name: string) {
  const title = name.trim();
  if (title === "" || title.length > 120 || /[\/\\:\x00-\x1f]/.test(title)) {
    throw new HttpError(422, "invalid_name", "Use a name of up to 120 characters without slashes or colons.", "/name");
  }
  return await db.system.workspaces.create({ ownerId, name: title });
}

const signedIn = { access: "authenticated" } as const;

/** The person's workspaces and settings. The first visit creates a workspace to write in. */
export const openLibrary = mutation({ ...signedIn, agents: false }, async ({ db, user }) => {
  const { id: ownerId } = requireUser(user);
  if (!(await db.system.preferences.get({ ownerId }))) {
    // The owner is unique here, so two windows opened at once can't both do this.
    const settings = await db.system.preferences.create({ ownerId });
    const workspace = await addWorkspace(db, ownerId, "Notes");
    await addItem(db, workspace.id, "Welcome.md", WELCOME);
    await db.system.preferences.update(settings.id, { main: workspace.id });
  }
  return await libraryOf(db, ownerId);
});

export const listWorkspaces = query(signedIn, async ({ db, user }) => {
  const library = await libraryOf(db, requireUser(user).id);
  return library.workspaces.map(({ id, name }) => ({ id, name }));
});

export const createWorkspace = mutation(
  { ...signedIn },
  async ({ db, user }, { name }: { name: string }) => {
    const workspace = await addWorkspace(db, requireUser(user).id, name);
    return { id: workspace.id, name: workspace.name };
  },
);

/** Moves the workspace to the trash. restoreWorkspace brings it back with its notes. */
export const deleteWorkspace = mutation(
  { ...signedIn, destructive: true },
  async ({ db, user }, { workspace }: { workspace: number }) => {
    await ownWorkspace(db, user, workspace);
    await db.system.workspaces.delete(workspace);
    return await libraryOf(db, requireUser(user).id);
  },
);

export const listDeletedWorkspaces = query(signedIn, async ({ db, user }) => {
  return await db.system.workspaces.list({
    where: { ownerId: requireUser(user).id }, deleted: "only", orderBy: { id: "desc" }, columns: { id: true, name: true },
  });
});

export const restoreWorkspace = mutation(
  { ...signedIn },
  async ({ db, user }, { workspace }: { workspace: number }) => {
    const ownerId = requireUser(user).id;
    const deleted = await db.system.workspaces.get({ id: workspace, ownerId }, { deleted: "only" });
    if (!deleted) throw new HttpError(404, "not_found", "This workspace can’t be restored.");
    await db.system.workspaces.restore(workspace);
    return await libraryOf(db, ownerId);
  },
);

export const setMainWorkspace = mutation(
  { ...signedIn, agents: false },
  async ({ db, user }, { workspace }: { workspace: number }) => {
    const ownerId = requireUser(user).id;
    await ownWorkspace(db, user, workspace);
    const settings = await db.system.preferences.get({ ownerId });
    if (settings) await db.system.preferences.update(settings.id, { main: workspace });
    return await libraryOf(db, ownerId);
  },
);

export const setAppearance = mutation(
  { ...signedIn, agents: false },
  async ({ db, user }, { theme, topToolbar }: { theme?: "light" | "dark"; topToolbar: boolean }) => {
    const settings = await db.system.preferences.get({ ownerId: requireUser(user).id });
    if (settings) await db.system.preferences.update(settings.id, { theme: theme ?? null, topToolbar });
    return { ok: true };
  },
);

/** Open tabs, the sidebar and daily note settings, so they follow the person to another browser. */
export const rememberSession = mutation(
  { ...signedIn, agents: false },
  async ({ db, user }, { workspace, session }: { workspace: number; session: Session }) => {
    await ownWorkspace(db, user, workspace);
    await db.system.workspaces.update(workspace, { session });
    return { ok: true };
  },
);

export const workspaceVersion = query(
  { ...signedIn, agents: false },
  async ({ db, user }, { workspace }: { workspace: number }) => ({ version: (await ownWorkspace(db, user, workspace)).version }),
);

export const listNotes = query(
  { ...signedIn },
  async ({ db, user }, { workspace }: { workspace: number }) => {
    const { name, version } = await ownWorkspace(db, user, workspace);
    const entries = await entriesOf(db, workspace);
    return {
      name,
      version,
      folders: foldersOf(entries),
      notes: entries.filter((entry) => !entry.path.endsWith("/"))
        .map(({ path, revision, editedAt }) => ({ path, revision: String(revision), editedAt })),
    };
  },
);

/** A note's Markdown and the revision to send back with saveNote. A folder has only a revision. */
export const readNote = query(
  { ...signedIn },
  async ({ db, user }, { workspace, path }: { workspace: number; path: string }) => {
    await ownWorkspace(db, user, workspace);
    if (!path.endsWith("/")) {
      const note = await noteAt(db, workspace, path);
      return { text: note.text, revision: String(note.revision) };
    }
    requirePath(path);
    return { text: "", revision: folderRevision(within(await entriesOf(db, workspace), path)) };
  },
);

export const saveNote = mutation(
  { ...signedIn },
  async ({ db, user }, { workspace, path, revision, text }: { workspace: number; path: string; revision: string; text: string }) => {
    requireSize(text);
    const version = await lockWorkspace(db, user, workspace);
    const note = await noteAt(db, workspace, path);
    // Also the answer to a save repeated after its response was lost.
    if (note.text === text) return { revision: String(note.revision), version };
    if (String(note.revision) !== revision) {
      throw new HttpError(409, "changed", "The note changed in another window.");
    }
    const saved = await db.system.items.update(note.id, { text, revision: note.revision + 1, editedAt: now() });
    return { revision: String(saved.revision), version };
  },
);

/** Creates a note, or a folder when the path ends in a slash. */
export const createNote = mutation(
  { ...signedIn },
  async ({ db, user }, { workspace, path, text = "" }: { workspace: number; path: string; text?: string }) => {
    requirePath(path);
    requireSize(text);
    const version = await lockWorkspace(db, user, workspace);
    const entries = await entriesOf(db, workspace);
    requireFree(entries, path);
    requireParent(entries, path);
    await addItem(db, workspace, path, path.endsWith("/") ? "" : text);
    return { path, version };
  },
);

/** Opens the note at this path, creating it and its folders the first time. */
export const openDailyNote = mutation(
  { ...signedIn },
  async ({ db, user }, { workspace, path }: { workspace: number; path: string }) => {
    requirePath(path);
    if (path.endsWith("/")) throw new HttpError(400, "invalid_path", "Choose a Markdown file inside the workspace.");
    await ownWorkspace(db, user, workspace);
    const existing = await db.system.items.get({ workspace, pathKey: keyOf(path) });
    if (existing) return { path: existing.path, created: false, version: null };
    const version = await lockWorkspace(db, user, workspace);
    const entries = await entriesOf(db, workspace);
    const other = entries.find((entry) => entry.path.toLowerCase() === path.toLowerCase());
    if (other) return { path: other.path, created: false, version };
    const folders = foldersOf(entries);
    for (const folder of parentsOf(path)) {
      if (!folders.includes(folder)) {
        requireFree(entries, folder);
        await addItem(db, workspace, folder, "");
      }
    }
    await addItem(db, workspace, path, "");
    return { path, created: true, version };
  },
);

/** Renames or moves a note, or a folder with everything in it. */
export const moveNote = mutation(
  { ...signedIn },
  async ({ db, user }, { workspace, path, target, revision }: { workspace: number; path: string; target: string; revision: string }) => {
    requirePath(target);
    const folder = path.endsWith("/");
    if (folder !== target.endsWith("/") || (folder && target.startsWith(path) && target !== path)) {
      throw new HttpError(400, "invalid_path", "Choose a valid destination inside the workspace.");
    }
    const version = await lockWorkspace(db, user, workspace);
    const { entries, affected } = await affectedBy(db, workspace, path, revision);
    requireFree(entries, target, path);
    requireParent(entries, target);
    for (const entry of affected) {
      const next = target + entry.path.slice(path.length);
      requirePath(next);
      await db.system.items.update(entry.id, { path: next, pathKey: keyOf(next) });
    }
    return { path: target, version };
  },
);

/** Moves a note, or a folder with everything in it, to the trash. restoreNote takes the token. */
export const trashNote = mutation(
  { ...signedIn, destructive: true },
  async ({ db, user }, { workspace, path, revision }: { workspace: number; path: string; revision: string }) => {
    const version = await lockWorkspace(db, user, workspace);
    const { affected } = await affectedBy(db, workspace, path, revision);
    const token = randomUUID() as string;
    for (const entry of affected) {
      await db.system.items.update(entry.id, { trash: token });
      await db.system.items.delete(entry.id);
    }
    return { token, path, version };
  },
);

export const listTrash = query(
  { ...signedIn },
  async ({ db, user }, { workspace }: { workspace: number }) => {
    await ownWorkspace(db, user, workspace);
    const rows = await db.system.items.list({
      where: { workspace }, deleted: "only", columns: { id: true, path: true, trash: true, deletedAt: true },
    });
    const deletions: { token: string; path: string; count: number; deletedAt: string }[] = [];
    // A deleted folder's own path is the shortest in its group, so it comes first.
    for (const { trash, path, deletedAt } of rows.sort((a, b) => a.path.length - b.path.length)) {
      if (!trash || !deletedAt) continue;
      const group = deletions.find((deletion) => deletion.token === trash);
      if (group) group.count += 1;
      else deletions.push({ token: trash, path, count: 1, deletedAt });
    }
    return deletions.sort((a, b) => b.deletedAt.localeCompare(a.deletedAt));
  },
);

export const restoreNote = mutation(
  { ...signedIn },
  async ({ db, user }, { workspace, token }: { workspace: number; token: string }) => {
    const version = await lockWorkspace(db, user, workspace);
    const rows = await db.system.items.list({
      where: { workspace, trash: token }, deleted: "only", columns: { id: true, path: true },
    });
    if (rows.length === 0) throw new HttpError(404, "not_found", "This item can no longer be restored here.");
    const entries = await entriesOf(db, workspace);
    const folders = foldersOf(entries);
    for (const row of rows) {
      requireFree(entries, row.path);
      for (const folder of parentsOf(row.path)) {
        if (!folders.includes(folder)) requireFree(entries, folder);
      }
      await db.system.items.restore(row.id);
      await db.system.items.update(row.id, { trash: null });
    }
    return { paths: rows.map((row) => row.path), version };
  },
);

/** Adds the files of a folder on the person's computer, a batch at a time. */
export const importNotes = mutation(
  { ...signedIn, agents: false },
  async ({ db, user }, { workspace, notes }: { workspace: number; notes: { path: string; text: string }[] }) => {
    const version = await lockWorkspace(db, user, workspace);
    for (const { path, text } of notes) {
      requirePath(path);
      requireSize(text);
      await addItem(db, workspace, path, path.endsWith("/") ? "" : text);
    }
    return { count: notes.length, version };
  },
);
