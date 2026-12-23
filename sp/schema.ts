import { f, table } from "spacepress";

// Only the functions in ./server.ts touch these tables. Each one starts by
// checking that the workspace belongs to the signed-in person.
const closed = { read: "system", create: "system", update: "system", delete: "system" } as const;

export type Session = {
  paths: string[];
  active?: string;
  sidebar: boolean;
  daily?: { enabled: boolean; folder: string; format: string };
};

export const workspaces = table({
  ownerId: f.integer(),
  name: f.text().max(120),
  // Goes up by one with every change to the workspace's files, so an open window
  // can ask whether anything is new without listing them.
  version: f.integer().default(0),
  session: f.json<Session>().optional(),
}, { access: closed, revisions: false }).index(["ownerId"]);

// A folder is a row whose path ends in a slash, as in Whitman's own file list.
// Deleting is a soft delete. Autosave writes after every pause in typing, so
// keeping a full copy per save would grow without limit.
export const items = table({
  // Not an f.ref(): deleting a workspace leaves its notes alone, so restoring it
  // brings all of them back. Nothing reads a note without finding its workspace.
  workspace: f.integer(),
  path: f.text().max(1024),
  // SHA-256 of the lowercase path. MySQL can't index the full path, and names
  // that differ only by case would collide when copied to a Mac.
  pathKey: f.text().max(64),
  text: f.text({ multiline: true }).default(""),
  revision: f.integer().default(1),
  editedAt: f.timestamp(),
  // Groups what one deletion moved to the trash.
  trash: f.text().max(36).optional(),
}, { access: closed, revisions: false }).index(["workspace", "pathKey"], { unique: true });

export const preferences = table({
  ownerId: f.integer().unique(),
  main: f.integer().optional(),
  theme: f.select(["light", "dark"]).optional(),
  topToolbar: f.boolean().default(false),
}, { access: closed, revisions: false });
