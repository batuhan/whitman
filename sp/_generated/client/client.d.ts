export type Id<Kind extends string = string> = number & {
	readonly __sp_kind?: Kind;
};
export type Role = "guest" | "subscriber" | "author" | "editor" | "admin";
export interface User {
	id: number;
	name: string;
	role: Role;
}
export interface Media {
	id: number;
	url: string;
	mime: string;
	size: number;
	width: number | null;
	height: number | null;
	alt: string | null;
	filename: string;
	createdAt: string;
	sizes: Record<string, {
		url: string;
		width: number;
		height: number;
	}>;
	focal: {
		x: number;
		y: number;
	} | null;
	author: number | null;
	caption: string;
}
export interface PrivateFile {
	id: number;
	bucket: string;
	filename: string;
	mime: string;
	size: number;
	sha256?: string | null;
	ownerId: number | null;
	createdAt: string;
	url: string;
}
export interface RevisionSummary {
	id: number;
	version: number;
	op: "create" | "update" | "delete" | "restore" | "purge";
	at: string;
	user: {
		id: number;
		name: string;
	} | null;
	schemaMigration: string | null;
	changed: string[] | null;
}
export interface RevisionDiff<T = Record<string, unknown>> {
	from: number;
	to: number;
	changes: {
		field: keyof T & string;
		from: unknown;
		to: unknown;
	}[];
}
export type Status = "draft" | "published" | "scheduled";
export type Locale = never;
export interface Workspace {
	id: Id<"workspaces">;
	ownerId: number;
	name: string;
	version: number;
	session: {
		paths: string[];
		active?: string;
		sidebar: boolean;
		daily?: {
			enabled: boolean;
			folder: string;
			format: string;
		};
	} | null;
	author: number | null;
	createdAt: string;
	updatedAt: string;
	deletedAt: string | null;
	deletedBy: number | null;
}
export interface WorkspaceInsert {
	ownerId: number;
	name: string;
	version?: number;
	session?: {
		paths: string[];
		active?: string;
		sidebar: boolean;
		daily?: {
			enabled: boolean;
			folder: string;
			format: string;
		};
	} | null;
}
export interface WorkspacePatch {
	ownerId?: number;
	name?: string;
	version?: number;
	session?: {
		paths: string[];
		active?: string;
		sidebar: boolean;
		daily?: {
			enabled: boolean;
			folder: string;
			format: string;
		};
	} | null;
}
export interface WorkspaceWith {}
export interface WorkspaceFilter {
	id?: number | null | {
		eq?: number | null;
		ne?: number | null;
		gt?: number;
		gte?: number;
		lt?: number;
		lte?: number;
		in?: number[];
		notIn?: number[];
		isNull?: true;
		isNotNull?: true;
	};
	ownerId?: number | null | {
		eq?: number | null;
		ne?: number | null;
		gt?: number;
		gte?: number;
		lt?: number;
		lte?: number;
		in?: number[];
		notIn?: number[];
		isNull?: true;
		isNotNull?: true;
	};
	name?: string | null | {
		eq?: string | null;
		ne?: string | null;
		gt?: string;
		gte?: string;
		lt?: string;
		lte?: string;
		in?: string[];
		notIn?: string[];
		like?: string;
		ilike?: string;
		notLike?: string;
		notIlike?: string;
		isNull?: true;
		isNotNull?: true;
	};
	version?: number | null | {
		eq?: number | null;
		ne?: number | null;
		gt?: number;
		gte?: number;
		lt?: number;
		lte?: number;
		in?: number[];
		notIn?: number[];
		isNull?: true;
		isNotNull?: true;
	};
	session?: {
		paths: string[];
		active?: string;
		sidebar: boolean;
		daily?: {
			enabled: boolean;
			folder: string;
			format: string;
		};
	} | null | {
		eq?: {
			paths: string[];
			active?: string;
			sidebar: boolean;
			daily?: {
				enabled: boolean;
				folder: string;
				format: string;
			};
		} | null;
		ne?: {
			paths: string[];
			active?: string;
			sidebar: boolean;
			daily?: {
				enabled: boolean;
				folder: string;
				format: string;
			};
		} | null;
		isNull?: true;
		isNotNull?: true;
	};
	author?: number | null | {
		eq?: number | null;
		ne?: number | null;
		gt?: number;
		gte?: number;
		lt?: number;
		lte?: number;
		in?: number[];
		notIn?: number[];
		isNull?: true;
		isNotNull?: true;
	};
	createdAt?: string | null | {
		eq?: string | null;
		ne?: string | null;
		gt?: string;
		gte?: string;
		lt?: string;
		lte?: string;
		in?: string[];
		notIn?: string[];
		isNull?: true;
		isNotNull?: true;
	};
	updatedAt?: string | null | {
		eq?: string | null;
		ne?: string | null;
		gt?: string;
		gte?: string;
		lt?: string;
		lte?: string;
		in?: string[];
		notIn?: string[];
		isNull?: true;
		isNotNull?: true;
	};
	deletedAt?: string | null | {
		eq?: string | null;
		ne?: string | null;
		gt?: string;
		gte?: string;
		lt?: string;
		lte?: string;
		in?: string[];
		notIn?: string[];
		isNull?: true;
		isNotNull?: true;
	};
	deletedBy?: number | null | {
		eq?: number | null;
		ne?: number | null;
		gt?: number;
		gte?: number;
		lt?: number;
		lte?: number;
		in?: number[];
		notIn?: number[];
		isNull?: true;
		isNotNull?: true;
	};
	AND?: WorkspaceFilter[];
	OR?: WorkspaceFilter[];
	NOT?: WorkspaceFilter;
}
export type WorkspaceOrder = Partial<Record<"id" | "ownerId" | "name" | "version" | "author" | "createdAt" | "updatedAt" | "deletedAt" | "deletedBy", "asc" | "desc">> | string;
export interface Item {
	id: Id<"items">;
	workspace: number;
	path: string;
	pathKey: string;
	text: string;
	revision: number;
	editedAt: string;
	trash: string | null;
	author: number | null;
	createdAt: string;
	updatedAt: string;
	deletedAt: string | null;
	deletedBy: number | null;
}
export interface ItemInsert {
	workspace: number;
	path: string;
	pathKey: string;
	text?: string;
	revision?: number;
	editedAt: string;
	trash?: string | null;
}
export interface ItemPatch {
	workspace?: number;
	path?: string;
	pathKey?: string;
	text?: string;
	revision?: number;
	editedAt?: string;
	trash?: string | null;
}
export interface ItemWith {}
export interface ItemFilter {
	id?: number | null | {
		eq?: number | null;
		ne?: number | null;
		gt?: number;
		gte?: number;
		lt?: number;
		lte?: number;
		in?: number[];
		notIn?: number[];
		isNull?: true;
		isNotNull?: true;
	};
	workspace?: number | null | {
		eq?: number | null;
		ne?: number | null;
		gt?: number;
		gte?: number;
		lt?: number;
		lte?: number;
		in?: number[];
		notIn?: number[];
		isNull?: true;
		isNotNull?: true;
	};
	path?: string | null | {
		eq?: string | null;
		ne?: string | null;
		gt?: string;
		gte?: string;
		lt?: string;
		lte?: string;
		in?: string[];
		notIn?: string[];
		like?: string;
		ilike?: string;
		notLike?: string;
		notIlike?: string;
		isNull?: true;
		isNotNull?: true;
	};
	pathKey?: string | null | {
		eq?: string | null;
		ne?: string | null;
		gt?: string;
		gte?: string;
		lt?: string;
		lte?: string;
		in?: string[];
		notIn?: string[];
		like?: string;
		ilike?: string;
		notLike?: string;
		notIlike?: string;
		isNull?: true;
		isNotNull?: true;
	};
	text?: string | null | {
		eq?: string | null;
		ne?: string | null;
		gt?: string;
		gte?: string;
		lt?: string;
		lte?: string;
		in?: string[];
		notIn?: string[];
		like?: string;
		ilike?: string;
		notLike?: string;
		notIlike?: string;
		isNull?: true;
		isNotNull?: true;
	};
	revision?: number | null | {
		eq?: number | null;
		ne?: number | null;
		gt?: number;
		gte?: number;
		lt?: number;
		lte?: number;
		in?: number[];
		notIn?: number[];
		isNull?: true;
		isNotNull?: true;
	};
	editedAt?: string | null | {
		eq?: string | null;
		ne?: string | null;
		gt?: string;
		gte?: string;
		lt?: string;
		lte?: string;
		in?: string[];
		notIn?: string[];
		isNull?: true;
		isNotNull?: true;
	};
	trash?: string | null | {
		eq?: string | null;
		ne?: string | null;
		gt?: string;
		gte?: string;
		lt?: string;
		lte?: string;
		in?: string[];
		notIn?: string[];
		like?: string;
		ilike?: string;
		notLike?: string;
		notIlike?: string;
		isNull?: true;
		isNotNull?: true;
	};
	author?: number | null | {
		eq?: number | null;
		ne?: number | null;
		gt?: number;
		gte?: number;
		lt?: number;
		lte?: number;
		in?: number[];
		notIn?: number[];
		isNull?: true;
		isNotNull?: true;
	};
	createdAt?: string | null | {
		eq?: string | null;
		ne?: string | null;
		gt?: string;
		gte?: string;
		lt?: string;
		lte?: string;
		in?: string[];
		notIn?: string[];
		isNull?: true;
		isNotNull?: true;
	};
	updatedAt?: string | null | {
		eq?: string | null;
		ne?: string | null;
		gt?: string;
		gte?: string;
		lt?: string;
		lte?: string;
		in?: string[];
		notIn?: string[];
		isNull?: true;
		isNotNull?: true;
	};
	deletedAt?: string | null | {
		eq?: string | null;
		ne?: string | null;
		gt?: string;
		gte?: string;
		lt?: string;
		lte?: string;
		in?: string[];
		notIn?: string[];
		isNull?: true;
		isNotNull?: true;
	};
	deletedBy?: number | null | {
		eq?: number | null;
		ne?: number | null;
		gt?: number;
		gte?: number;
		lt?: number;
		lte?: number;
		in?: number[];
		notIn?: number[];
		isNull?: true;
		isNotNull?: true;
	};
	AND?: ItemFilter[];
	OR?: ItemFilter[];
	NOT?: ItemFilter;
}
export type ItemOrder = Partial<Record<"id" | "workspace" | "path" | "pathKey" | "text" | "revision" | "editedAt" | "trash" | "author" | "createdAt" | "updatedAt" | "deletedAt" | "deletedBy", "asc" | "desc">> | string;
export interface Preference {
	id: Id<"preferences">;
	ownerId: number;
	main: number | null;
	theme: "light" | "dark" | null;
	topToolbar: boolean;
	author: number | null;
	createdAt: string;
	updatedAt: string;
	deletedAt: string | null;
	deletedBy: number | null;
}
export interface PreferenceInsert {
	ownerId: number;
	main?: number | null;
	theme?: "light" | "dark" | null;
	topToolbar?: boolean;
}
export interface PreferencePatch {
	ownerId?: number;
	main?: number | null;
	theme?: "light" | "dark" | null;
	topToolbar?: boolean;
}
export interface PreferenceWith {}
export interface PreferenceFilter {
	id?: number | null | {
		eq?: number | null;
		ne?: number | null;
		gt?: number;
		gte?: number;
		lt?: number;
		lte?: number;
		in?: number[];
		notIn?: number[];
		isNull?: true;
		isNotNull?: true;
	};
	ownerId?: number | null | {
		eq?: number | null;
		ne?: number | null;
		gt?: number;
		gte?: number;
		lt?: number;
		lte?: number;
		in?: number[];
		notIn?: number[];
		isNull?: true;
		isNotNull?: true;
	};
	main?: number | null | {
		eq?: number | null;
		ne?: number | null;
		gt?: number;
		gte?: number;
		lt?: number;
		lte?: number;
		in?: number[];
		notIn?: number[];
		isNull?: true;
		isNotNull?: true;
	};
	theme?: "light" | "dark" | null | {
		eq?: "light" | "dark" | null;
		ne?: "light" | "dark" | null;
		gt?: "light" | "dark";
		gte?: "light" | "dark";
		lt?: "light" | "dark";
		lte?: "light" | "dark";
		in?: ("light" | "dark")[];
		notIn?: ("light" | "dark")[];
		like?: string;
		ilike?: string;
		notLike?: string;
		notIlike?: string;
		isNull?: true;
		isNotNull?: true;
	};
	topToolbar?: boolean | null | {
		eq?: boolean | null;
		ne?: boolean | null;
		gt?: boolean;
		gte?: boolean;
		lt?: boolean;
		lte?: boolean;
		in?: boolean[];
		notIn?: boolean[];
		isNull?: true;
		isNotNull?: true;
	};
	author?: number | null | {
		eq?: number | null;
		ne?: number | null;
		gt?: number;
		gte?: number;
		lt?: number;
		lte?: number;
		in?: number[];
		notIn?: number[];
		isNull?: true;
		isNotNull?: true;
	};
	createdAt?: string | null | {
		eq?: string | null;
		ne?: string | null;
		gt?: string;
		gte?: string;
		lt?: string;
		lte?: string;
		in?: string[];
		notIn?: string[];
		isNull?: true;
		isNotNull?: true;
	};
	updatedAt?: string | null | {
		eq?: string | null;
		ne?: string | null;
		gt?: string;
		gte?: string;
		lt?: string;
		lte?: string;
		in?: string[];
		notIn?: string[];
		isNull?: true;
		isNotNull?: true;
	};
	deletedAt?: string | null | {
		eq?: string | null;
		ne?: string | null;
		gt?: string;
		gte?: string;
		lt?: string;
		lte?: string;
		in?: string[];
		notIn?: string[];
		isNull?: true;
		isNotNull?: true;
	};
	deletedBy?: number | null | {
		eq?: number | null;
		ne?: number | null;
		gt?: number;
		gte?: number;
		lt?: number;
		lte?: number;
		in?: number[];
		notIn?: number[];
		isNull?: true;
		isNotNull?: true;
	};
	AND?: PreferenceFilter[];
	OR?: PreferenceFilter[];
	NOT?: PreferenceFilter;
}
export type PreferenceOrder = Partial<Record<"id" | "ownerId" | "main" | "theme" | "topToolbar" | "author" | "createdAt" | "updatedAt" | "deletedAt" | "deletedBy", "asc" | "desc">> | string;
export type OpenLibraryInput = Record<string, never>;
export type OpenLibraryOutput = {
	workspaces: ({
		id: number;
		name: string;
		session: {
			paths: string[];
			active?: string;
			sidebar: boolean;
			daily?: {
				enabled: boolean;
				folder: string;
				format: string;
			};
		} | null;
	})[];
	main: number | null;
	theme: "light" | "dark" | null;
	topToolbar: boolean;
};
export type ListWorkspacesInput = Record<string, never>;
export type ListWorkspacesOutput = ({
	id: number;
	name: string;
})[];
export interface CreateWorkspaceInput {
	name: string;
}
export type CreateWorkspaceOutput = {
	id: number;
	name: string;
};
export interface DeleteWorkspaceInput {
	workspace: number;
}
export type DeleteWorkspaceOutput = {
	workspaces: ({
		id: number;
		name: string;
		session: {
			paths: string[];
			active?: string;
			sidebar: boolean;
			daily?: {
				enabled: boolean;
				folder: string;
				format: string;
			};
		} | null;
	})[];
	main: number | null;
	theme: "light" | "dark" | null;
	topToolbar: boolean;
};
export type ListDeletedWorkspacesInput = Record<string, never>;
export type ListDeletedWorkspacesOutput = ({
	id: number;
	name: string;
})[];
export interface RestoreWorkspaceInput {
	workspace: number;
}
export type RestoreWorkspaceOutput = {
	workspaces: ({
		id: number;
		name: string;
		session: {
			paths: string[];
			active?: string;
			sidebar: boolean;
			daily?: {
				enabled: boolean;
				folder: string;
				format: string;
			};
		} | null;
	})[];
	main: number | null;
	theme: "light" | "dark" | null;
	topToolbar: boolean;
};
export interface SetMainWorkspaceInput {
	workspace: number;
}
export type SetMainWorkspaceOutput = {
	workspaces: ({
		id: number;
		name: string;
		session: {
			paths: string[];
			active?: string;
			sidebar: boolean;
			daily?: {
				enabled: boolean;
				folder: string;
				format: string;
			};
		} | null;
	})[];
	main: number | null;
	theme: "light" | "dark" | null;
	topToolbar: boolean;
};
export interface SetAppearanceInput {
	theme?: "light" | "dark";
	topToolbar: boolean;
}
export type SetAppearanceOutput = {
	ok: boolean;
};
export interface RememberSessionInput {
	workspace: number;
	session: {
		paths: string[];
		active?: string;
		sidebar: boolean;
		daily?: {
			enabled: boolean;
			folder: string;
			format: string;
		};
	};
}
export type RememberSessionOutput = {
	ok: boolean;
};
export interface WorkspaceVersionInput {
	workspace: number;
}
export type WorkspaceVersionOutput = {
	version: number;
};
export interface ListNotesInput {
	workspace: number;
}
export type ListNotesOutput = {
	name: string;
	version: number;
	folders: string[];
	notes: ({
		path: string;
		revision: string;
		editedAt: string;
	})[];
};
export interface ReadNoteInput {
	workspace: number;
	path: string;
}
export type ReadNoteOutput = {
	text: string;
	revision: string;
} | {
	text: "";
	revision: string;
};
export interface SaveNoteInput {
	workspace: number;
	path: string;
	revision: string;
	text: string;
}
export type SaveNoteOutput = {
	revision: string;
	version: number;
};
export interface CreateNoteInput {
	workspace: number;
	path: string;
	text?: string;
}
export type CreateNoteOutput = {
	path: string;
	version: number;
};
export interface OpenDailyNoteInput {
	workspace: number;
	path: string;
}
export type OpenDailyNoteOutput = {
	path: string;
	created: boolean;
	version: null;
} | {
	path: string;
	created: boolean;
	version: number;
} | {
	path: string;
	created: boolean;
	version: number;
};
export interface MoveNoteInput {
	workspace: number;
	path: string;
	target: string;
	revision: string;
}
export type MoveNoteOutput = {
	path: string;
	version: number;
};
export interface TrashNoteInput {
	workspace: number;
	path: string;
	revision: string;
}
export type TrashNoteOutput = {
	token: string;
	path: string;
	version: number;
};
export interface ListTrashInput {
	workspace: number;
}
export type ListTrashOutput = ({
	token: string;
	path: string;
	count: number;
	deletedAt: string;
})[];
export interface RestoreNoteInput {
	workspace: number;
	token: string;
}
export type RestoreNoteOutput = {
	paths: string[];
	version: number;
};
export interface ImportNotesInput {
	workspace: number;
	notes: ({
		path: string;
		text: string;
	})[];
}
export type ImportNotesOutput = {
	count: number;
	version: number;
};
export interface Collections {
	workspaces: {
		row: Workspace;
		insert: WorkspaceInsert;
		patch: WorkspacePatch;
		with: WorkspaceWith;
		filter: WorkspaceFilter;
		order: WorkspaceOrder;
	};
	items: {
		row: Item;
		insert: ItemInsert;
		patch: ItemPatch;
		with: ItemWith;
		filter: ItemFilter;
		order: ItemOrder;
	};
	preferences: {
		row: Preference;
		insert: PreferenceInsert;
		patch: PreferencePatch;
		with: PreferenceWith;
		filter: PreferenceFilter;
		order: PreferenceOrder;
	};
}
export interface Globals {}
export interface Actions {
	openLibrary: {
		input: OpenLibraryInput;
		output: OpenLibraryOutput;
	};
	listWorkspaces: {
		input: ListWorkspacesInput;
		output: ListWorkspacesOutput;
	};
	createWorkspace: {
		input: CreateWorkspaceInput;
		output: CreateWorkspaceOutput;
	};
	deleteWorkspace: {
		input: DeleteWorkspaceInput;
		output: DeleteWorkspaceOutput;
	};
	listDeletedWorkspaces: {
		input: ListDeletedWorkspacesInput;
		output: ListDeletedWorkspacesOutput;
	};
	restoreWorkspace: {
		input: RestoreWorkspaceInput;
		output: RestoreWorkspaceOutput;
	};
	setMainWorkspace: {
		input: SetMainWorkspaceInput;
		output: SetMainWorkspaceOutput;
	};
	setAppearance: {
		input: SetAppearanceInput;
		output: SetAppearanceOutput;
	};
	rememberSession: {
		input: RememberSessionInput;
		output: RememberSessionOutput;
	};
	workspaceVersion: {
		input: WorkspaceVersionInput;
		output: WorkspaceVersionOutput;
	};
	listNotes: {
		input: ListNotesInput;
		output: ListNotesOutput;
	};
	readNote: {
		input: ReadNoteInput;
		output: ReadNoteOutput;
	};
	saveNote: {
		input: SaveNoteInput;
		output: SaveNoteOutput;
	};
	createNote: {
		input: CreateNoteInput;
		output: CreateNoteOutput;
	};
	openDailyNote: {
		input: OpenDailyNoteInput;
		output: OpenDailyNoteOutput;
	};
	moveNote: {
		input: MoveNoteInput;
		output: MoveNoteOutput;
	};
	trashNote: {
		input: TrashNoteInput;
		output: TrashNoteOutput;
	};
	listTrash: {
		input: ListTrashInput;
		output: ListTrashOutput;
	};
	restoreNote: {
		input: RestoreNoteInput;
		output: RestoreNoteOutput;
	};
	importNotes: {
		input: ImportNotesInput;
		output: ImportNotesOutput;
	};
}
export declare const SCHEMA: {
	readonly name: "whitman";
	readonly app: "whitman";
	readonly abilities: {
		readonly actions: {
			readonly openLibrary: {
				readonly ability: "open-library";
			};
			readonly listWorkspaces: {
				readonly ability: "list-workspaces";
				readonly readonly: true;
				readonly idempotent: true;
			};
			readonly createWorkspace: {
				readonly ability: "create-workspace";
			};
			readonly deleteWorkspace: {
				readonly ability: "delete-workspace";
				readonly destructive: true;
			};
			readonly listDeletedWorkspaces: {
				readonly ability: "list-deleted-workspaces";
				readonly readonly: true;
				readonly idempotent: true;
			};
			readonly restoreWorkspace: {
				readonly ability: "restore-workspace";
			};
			readonly setMainWorkspace: {
				readonly ability: "set-main-workspace";
			};
			readonly setAppearance: {
				readonly ability: "set-appearance";
			};
			readonly rememberSession: {
				readonly ability: "remember-session";
			};
			readonly workspaceVersion: {
				readonly ability: "workspace-version";
				readonly readonly: true;
				readonly idempotent: true;
			};
			readonly listNotes: {
				readonly ability: "list-notes";
				readonly readonly: true;
				readonly idempotent: true;
			};
			readonly readNote: {
				readonly ability: "read-note";
				readonly readonly: true;
				readonly idempotent: true;
			};
			readonly saveNote: {
				readonly ability: "save-note";
			};
			readonly createNote: {
				readonly ability: "create-note";
			};
			readonly openDailyNote: {
				readonly ability: "open-daily-note";
			};
			readonly moveNote: {
				readonly ability: "move-note";
			};
			readonly trashNote: {
				readonly ability: "trash-note";
				readonly destructive: true;
			};
			readonly listTrash: {
				readonly ability: "list-trash";
				readonly readonly: true;
				readonly idempotent: true;
			};
			readonly restoreNote: {
				readonly ability: "restore-note";
			};
			readonly importNotes: {
				readonly ability: "import-notes";
			};
		};
		readonly globals: {};
	};
	readonly collections: {
		readonly workspaces: {
			readonly path: "workspaces";
			readonly primaryKey: "id";
			readonly drafts: false;
			readonly revisions: false;
			readonly softDelete: true;
			readonly localized: false;
			readonly relations: {};
			readonly media: readonly [];
			readonly mediaList: readonly [];
			readonly files: readonly [];
			readonly ability: "workspaces";
		};
		readonly items: {
			readonly path: "items";
			readonly primaryKey: "id";
			readonly drafts: false;
			readonly revisions: false;
			readonly softDelete: true;
			readonly localized: false;
			readonly relations: {};
			readonly media: readonly [];
			readonly mediaList: readonly [];
			readonly files: readonly [];
			readonly ability: "items";
		};
		readonly preferences: {
			readonly path: "preferences";
			readonly primaryKey: "id";
			readonly drafts: false;
			readonly revisions: false;
			readonly softDelete: true;
			readonly localized: false;
			readonly relations: {};
			readonly media: readonly [];
			readonly mediaList: readonly [];
			readonly files: readonly [];
			readonly ability: "preferences";
		};
	};
	readonly globals: readonly [];
	readonly actions: readonly ["openLibrary", "listWorkspaces", "createWorkspace", "deleteWorkspace", "listDeletedWorkspaces", "restoreWorkspace", "setMainWorkspace", "setAppearance", "rememberSession", "workspaceVersion", "listNotes", "readNote", "saveNote", "createNote", "openDailyNote", "moveNote", "trashNote", "listTrash", "restoreNote", "importNotes"];
	readonly buckets: readonly [];
};
export type SchemaDescriptor = typeof SCHEMA;
type Descriptor = typeof SCHEMA;
type CollectionDescriptors = Descriptor["collections"];
/** Schema keys of every collection (`client.<key>`). */
export type CollectionKey = keyof Collections & keyof CollectionDescriptors & string;
type Row<K extends CollectionKey> = Collections[K]["row"];
type Rels<K extends CollectionKey> = CollectionDescriptors[K]["relations"];
type IdOf<K extends CollectionKey> = Row<K>[CollectionDescriptors[K]["primaryKey"] & keyof Row<K>];
/** `with` keys that load something (`false`/`undefined` entries load nothing). */
type Requested<W> = { [P in keyof W]-?: W[P] extends false | undefined | null ? never : P }[keyof W];
type NestedWith<V> = V extends {
	with: infer W;
} ? W : {};
type RelationValue<
	R,
	V
> = R extends {
	kind: "one";
	collection: infer T extends CollectionKey;
	optional: infer O;
} ? RowWith<T, NestedWith<V>> | (O extends false ? never : null) : R extends {
	kind: "many";
	collection: infer T extends CollectionKey;
} ? RowWith<T, NestedWith<V>>[] : never;
type WithValue<
	K extends CollectionKey,
	P,
	V
> = P extends keyof Rels<K> ? RelationValue<Rels<K>[P], V> : P extends CollectionDescriptors[K]["mediaList"][number] ? Media[] | (null extends Row<K>[P & keyof Row<K>] ? null : never) : P extends CollectionDescriptors[K]["media"][number] ? Media | null : P extends CollectionDescriptors[K]["files"][number] ? PrivateFile | number | (null extends Row<K>[P & keyof Row<K>] ? null : never) : never;
/**
* A row of collection `K` loaded with `with: W`: `one` relations become the related row (or null when
* optional), `many` relations a list, and requested media columns are replaced in place by media rows.
* Requested file columns become the file row when the bucket's read rule admits the viewer, else stay the id.
*/
export type RowWith<
	K extends CollectionKey,
	W
> = [Requested<W>] extends [never] ? Row<K> : ([Requested<W> & keyof Row<K>] extends [never] ? Row<K> : Omit<Row<K>, Requested<W> & keyof Row<K>>) & { -readonly [P in Exclude<Requested<W>, OptionalKeys<Row<K>>>]: WithValue<K, P, W[P]> } & { -readonly [P in Extract<Requested<W>, OptionalKeys<Row<K>>>]?: WithValue<K, P, W[P]> };
type OptionalKeys<T> = { [P in keyof T]-?: {} extends Pick<T, P> ? P : never }[keyof T] & PropertyKey;
/** Rejects `with` keys that are neither relations nor media columns (`with: { autor: true }`). */
type ExactWith<
	K extends CollectionKey,
	W
> = W & { [P in Exclude<keyof W, keyof Collections[K]["with"]>]: never };
type StatusQuery<K extends CollectionKey> = CollectionDescriptors[K]["drafts"] extends true ? {
	/** Shorthand for `where: { status }` (ANDed with `where`). */ status?: Status;
} : {};
type LocaleQuery<K extends CollectionKey> = CollectionDescriptors[K]["localized"] extends true ? {
	/** Rows in this locale, falling back to the default locale per translation group; `"*"` = every row. Default: the default locale. */ locale?: Locale | "*";
} : {};
export type ListQuery<
	K extends CollectionKey,
	W = Collections[K]["with"]
> = {
	where?: Collections[K]["filter"];
	/** `{ createdAt: "desc", title: "asc" }` or the wire form `"-createdAt,title"`. */
	orderBy?: Collections[K]["order"];
	limit?: number;
	offset?: number;
	search?: string;
	with?: W;
	/** Soft-delete filter: `"exclude"` (default), `"include"`, or `"only"`. Non-default modes require `restore` or `delete` access. */
	deleted?: "exclude" | "include" | "only";
} & StatusQuery<K> & LocaleQuery<K>;
/**
* A read. Await it for one answer, or `subscribe` to keep it current: the callback gets the result
* now and again whenever it changes, always as this client's visitor reads it.
*/
export interface Query<T> extends Promise<T> {
	/** The same for the same call with the same arguments: what a cache or a hook keys on. */
	readonly key: string;
	/**
	* Calls `onData` with the result, and again each time it changes. `onError` gets the problem of a
	* read the server refuses (a `get` whose row is missing or unreadable is a 404) and network
	* failures; the subscription continues. `seed` is an answer rendered on the server
	* (`SpacePress\Live\Module::evaluate`): its data is delivered at once and its token sent with the
	* first request. Returns a function that ends the subscription.
	*/
	subscribe(onData: (data: T) => void, onError?: (error: SpacePressError) => void, seed?: {
		token: string;
		data: T;
	}): () => void;
	/**
	* Shows subscribers `update(current)` at once, before the server has answered a write. Call
	* `settle()` when the write succeeded (the change stays until the server's next answer replaces
	* it) or `rollback()` when it failed (subscribers get the server's data back).
	*/
	optimistic(update: (current: T) => T): {
		settle(): void;
		rollback(): void;
	};
}
export interface CollectionClient<K extends CollectionKey> {
	list<const W extends Collections[K]["with"] = Extract<{}, Collections[K]["with"]>>(q?: ListQuery<K, ExactWith<K, W>>): Query<RowWith<K, W>[]>;
	/**
	* One page and the `cursor` of the next (null on the last page): pass it back as `cursor`. A page
	* with `offset` can be awaited but not subscribed to (`subscribe` throws): subscribe by `cursor`.
	*/
	paginate<const W extends Collections[K]["with"] = Extract<{}, Collections[K]["with"]>>(q?: ListQuery<K, ExactWith<K, W>> & {
		cursor?: string | null;
	}): Query<{
		rows: RowWith<K, W>[];
		cursor: string | null;
	}>;
	/** With `locale`, the row of `id`'s translation group in that locale (or its fallback). */
	get<const W extends Collections[K]["with"] = Extract<{}, Collections[K]["with"]>>(id: IdOf<K>, q?: {
		with?: ExactWith<K, W>;
	} & LocaleQuery<K>): Query<RowWith<K, W>>;
	/** How many rows `list` with this filter would return without a limit. */
	count(q?: {
		where?: Collections[K]["filter"];
	} & StatusQuery<K> & LocaleQuery<K>): Query<number>;
	create(data: Collections[K]["insert"]): Promise<Row<K>>;
	/**
	* On a collection, add `_rev` (from a read) to the patch to refuse the update when the row changed
	* since: a 409 `stale_revision`. While someone else has the row open in the editor the update is a
	* 409 `locked`; `takeover: true` takes over their edit lock.
	*/
	update(id: IdOf<K>, patch: Collections[K]["patch"] & WriteConditions): Promise<Row<K>>;
	delete(id: IdOf<K>, options?: WriteConditions): Promise<Row<K>>;
	/** Restores a soft-deleted row (and any cascade-deleted children sharing its deletion group). */
	restore(id: IdOf<K>): Promise<Row<K>>;
	/** Permanently removes the row from storage (default access `"system"`). */
	purge(id: IdOf<K>): Promise<Row<K>>;
	/** `list(q).subscribe(onRows, onError)`. Returns a function that stops watching. */
	watch<const W extends Collections[K]["with"] = Extract<{}, Collections[K]["with"]>>(q: ListQuery<K, ExactWith<K, W>> | undefined, onRows: (rows: RowWith<K, W>[]) => void, onError?: (error: SpacePressError) => void): () => void;
	revisions: {
		/** Newest first. Needs `update` access on the row. */
		list(id: IdOf<K>): Promise<RevisionSummary[]>;
		get(id: IdOf<K>, revisionId: number): Promise<Row<K>>;
		/** Diffs two revisions (by version or revision id) as this viewer may read them. */
		diff(id: IdOf<K>, fromVersion: number, toVersion: number): Promise<RevisionDiff<Row<K>>>;
		/** Runs the update pipeline with the revision as the patch; returns the updated row. */
		restore(id: IdOf<K>, revisionId: number): Promise<Row<K>>;
	};
	/**
	* Save `patch` as the item's staged version: the live row stays as it is until `promote`. One
	* staged version per item, shared by everyone who may update it; each call adds to it. Post
	* kinds only. Every staged call needs `update` access on the row, and answers 404 without it.
	*/
	stage(id: IdOf<K>, patch: Collections[K]["patch"] & WriteConditions): Promise<StagedVersion<K>>;
	/** The staged version: the row as it would be once promoted. 404 when nothing is staged. */
	staged(id: IdOf<K>): Promise<StagedVersion<K>>;
	/** The staged fields whose value differs from the live row, with both values. */
	compare(id: IdOf<K>): Promise<StagedComparison<K>>;
	/**
	* Make the staged version live, as an update of the row by the caller. With `at` (a future ISO
	* time) the promote is scheduled instead, and `at: null` cancels a scheduled one; both return
	* the staged version.
	*/
	promote(id: IdOf<K>, options?: WriteConditions): Promise<Row<K>>;
	promote(id: IdOf<K>, options: {
		at: string | null;
	} & WriteConditions): Promise<StagedVersion<K>>;
	/** End the staged version. It stays in the row's revisions, as `revision`. */
	discard(id: IdOf<K>, options?: WriteConditions): Promise<{
		revision: number;
	}>;
	/** A signed link to the staged version that works without signing in for `ttl` seconds (an hour by default). */
	previewLink(id: IdOf<K>, options?: {
		ttl?: number;
	}): Promise<StagedPreview>;
}
/** A staged version: the row once promoted, the fields that are staged, who staged last. */
/**
* A write's conditions on a collection's row: `_rev`, the token a read returned (the row's own, or a
* staged version's for stage, promote and discard), refuses the write if the row changed since;
* `takeover` takes over another user's edit lock.
*/
export interface WriteConditions {
	_rev?: string;
	takeover?: boolean;
}
export interface StagedVersion<K extends CollectionKey> {
	/** The revision holding it. */
	id: number;
	row: Row<K>;
	fields: (keyof Row<K> & string)[];
	by: {
		id: number;
		name: string;
	} | null;
	at: string;
	/** When a scheduled promote runs, or null. */
	promoteAt: string | null;
	/** The staged version's token, for the next stage, promote or discard. */
	_rev: string;
	/** Why the last scheduled promote did not run. */
	error?: {
		code: string;
		detail: string;
		at: string;
	};
}
export interface StagedComparison<K extends CollectionKey> extends Omit<StagedVersion<K>, "row" | "fields"> {
	changes: { [F in keyof Row<K> & string]: {
		field: F;
		live: Row<K>[F];
		staged: Row<K>[F];
	} }[keyof Row<K> & string][];
}
export interface StagedPreview {
	token: string;
	expiresAt: string;
	/** Reads the staged version without signing in. */
	api: string;
	/** The item's own page showing the staged version, when the kind has a public URL. */
	url: string | null;
}
export interface MediaQuery {
	where?: Record<string, unknown>;
	orderBy?: Record<string, "asc" | "desc"> | string;
	limit?: number;
	offset?: number;
}
export interface MediaClient {
	list(q?: MediaQuery): Promise<Media[]>;
	get(id: number): Promise<Media>;
	/** `multipart/form-data` with fields `file` and `alt`. */
	upload(file: Blob, opts?: {
		alt?: string;
		filename?: string;
	}): Promise<Media>;
	/** Editors only. A new `focal` point (0..1 from the top-left) regenerates every `cover` size. */
	update(id: number, patch: {
		alt?: string | null;
		focal?: {
			x: number;
			y: number;
		} | null;
	}): Promise<Media>;
	delete(id: number): Promise<Media>;
}
export interface FileBucketClient {
	/** `multipart/form-data` field `file`; the bucket's `accept`, `maxBytes` and `create` rule apply. */
	upload(file: Blob, opts?: {
		filename?: string;
	}): Promise<PrivateFile>;
	/** The row with a fresh `url`: a signed download link valid for 5 minutes. */
	get(id: number): Promise<PrivateFile>;
	delete(id: number): Promise<PrivateFile>;
}
export type FilesClient = { readonly [B in Descriptor["buckets"][number]]: FileBucketClient };
export type ActionsClient = { [A in keyof Actions]: {} extends Actions[A]["input"] ? (input?: Actions[A]["input"]) => Promise<Actions[A]["output"]> : (input: Actions[A]["input"]) => Promise<Actions[A]["output"]> };
export type GlobalsClient = { [G in keyof Globals]: {
	get(): Promise<Globals[G]["row"]>;
	update(patch: Globals[G]["patch"]): Promise<Globals[G]["row"]>;
} };
/** The tokens a signed-in client holds (`auth.session()`). */
export interface Session {
	accessToken: string;
	refreshToken: string;
	/** Epoch milliseconds. */
	expiresAt: number;
}
export interface AuthClient {
	/** Redirects to `<issuer>/authorize` (PKCE S256); the promise never settles. */
	signIn(opts?: {
		returnTo?: string;
	}): Promise<never>;
	/** On the redirect URI: exchanges `?code` at `<issuer>/token`, keeps the tokens, returns the user. */
	handleCallback(): Promise<User>;
	/** Starts a guest session (`role: "guest"`) and keeps its tokens. */
	guest(): Promise<User>;
	/** Sends the current guest to the issuer's screens to upgrade in place; never settles. */
	upgrade(): Promise<never>;
	/** The signed-in user (with `member`, the auth collection row, when the app has one), or null. */
	me(): Promise<User | null>;
	/** Revokes the session and forgets the tokens; also signs out at the issuer when `returnTo` is given. */
	signOut(opts?: {
		returnTo?: string;
	}): Promise<void>;
	/** The held tokens, for server-side callers that forward them; null when signed out. */
	session(): Session | null;
}
/** Reference to a query accepted by `client.cache` (a `Query`, an `api.<kind>.list(...)` ref, or a cache key). */
export type CacheTarget<T = unknown> = Query<T> | {
	readonly __sp: "query";
	readonly kind: string;
	readonly op: "list" | "get" | "count" | "paginate";
	readonly id?: string | number;
	readonly args?: Record<string, unknown>;
} | string;
/** Normalized per-page query cache exposed at `client.cache`. */
export interface ClientCache {
	get<T = unknown>(target: CacheTarget<T>): T | undefined;
	set<T = unknown>(target: CacheTarget<T>, valueOrUpdater: T | ((current: T | undefined) => T)): {
		settle(): void;
		rollback(): void;
	};
	optimistic<T = unknown>(target: CacheTarget<T>, update: (current: T) => T): {
		settle(): void;
		rollback(): void;
	};
	updateKind(kind: string, update: (current: unknown, descriptor: {
		kind?: string;
		op: string;
		id?: string | number;
		args?: Record<string, unknown>;
	}) => unknown): {
		settle(): void;
		rollback(): void;
	};
	invalidate(topics?: string | readonly string[]): void;
	revisions(): Record<string, number>;
	applyRevisions(revs: Record<string, number>): string[];
	sync(topics?: Record<string, number>): Promise<{
		status: number;
		revisions: Record<string, number>;
		changed: string[];
	}>;
}
export type Client = { readonly [K in CollectionKey]: CollectionClient<K> } & {
	readonly media: MediaClient;
	readonly files: FilesClient;
	readonly actions: ActionsClient;
	readonly globals: GlobalsClient;
	readonly auth: AuthClient;
	readonly cache: ClientCache;
	/** `GET /wp-json/spacepress/v1`: the app's description (kinds, fields, globals, actions), as `spacepress pull` reads it. */
	schema(): Promise<unknown>;
};
/** One committed transaction's changes, as the runtime's `sp_realtime_changes` hook sends them. */
export interface ChangeNotice {
	id: string;
	at: string;
	/** `ids: null` means "some rows changed": too many to list, or ids withheld from a shared room. */
	changes: {
		collection: string;
		ops: ("create" | "update" | "delete")[];
		ids: (string | number)[] | null;
	}[];
}
/**
* Delivers change notices from the host (Cast, a WebSocket relay, Pusher, ...). SpacePress ships none.
* `connect` starts delivery and returns a stop function; call `status("live")` once notices flow
* and `status("down")` when they stop, so the client polls meanwhile.
*/
export interface RealtimeTransport {
	connect(deliver: (notice: ChangeNotice) => void, status: (state: "live" | "down") => void): () => void;
}
export interface RealtimeOptions {
	/** The transport. Default: the one a host registered with `registerRealtimeTransport`; `false` = polling only. */
	transport?: RealtimeTransport | false;
	/**
	* How often subscriptions ask the server while no transport is live. Default: adaptive, between
	* the bounds the server gives (2 s after a change, growing by half up to 30 s while nothing
	* changes, each wait jittered by 20%). `{ min, max }` sets the bounds, a number a fixed interval,
	* and `false` turns polling off. A hidden tab doesn't poll; it asks once when it is shown again.
	*/
	pollMs?: number | false | {
		min?: number;
		max?: number;
	};
	/**
	* A slow safety refresh while the transport is live, covering a notice the transport lost.
	* Default 60000 with up to ±20% jitter per refresh; `false` turns it off.
	*/
	livePollMs?: number | false;
	/** Enable lightweight `GET /_sync?topics=...` 304 revision checks on poll ticks (default: true). */
	sync?: boolean;
	/** Enable Spacefast Server-Sent Events (`GET /_events?topics=...`) push invalidation (default: auto from page capability). */
	sse?: boolean;
	/** Optional custom `EventSource` constructor (for tests or non-browser runtimes). */
	EventSource?: new (url: string, init?: {
		withCredentials?: boolean;
	}) => EventSourceLike;
}
export interface EventSourceLike {
	readonly readyState: number;
	addEventListener(type: string, listener: (event: {
		data?: string;
		lastEventId?: string;
	}) => void): void;
	removeEventListener?(type: string, listener: (event: {
		data?: string;
		lastEventId?: string;
	}) => void): void;
	close(): void;
}
/** For host scripts: every client on this page, created before or after, uses this transport by default. */
export declare function registerRealtimeTransport(transport: RealtimeTransport): void;
export interface ClientOptions {
	/**
	* The site's REST root: "https://x.test/wp-json" (or "https://x.test/?rest_route=" without pretty
	* permalinks; WordPress names it in the `Link: <…>; rel="https://api.w.org/"` header of every page).
	* The app's API URL ("https://x.test/wp-json/spacepress/v1") is accepted too, and a site URL without
	* either is taken as its `/wp-json`. Default: the root a SpacePress page names for the client, else
	* `/wp-json` on the page's origin.
	*/
	url?: string;
	/**
	* The app API's route below the REST root, when the site serves it somewhere other than
	* `/spacepress/v1` (`sp_api_namespace`). With it, `url` is taken as the REST root as given, so a
	* site with another REST prefix (`https://x.test/api`) works too. A SpacePress page names both.
	*/
	api?: string;
	/**
	* Use what a WordPress page prints for the client (`wp-script-module-data-@spacepress/client`): its
	* REST root and the app API's namespace (unless `url` is given), and a signed-in visitor's REST
	* nonce (unless `fetch`, `headers`, `nonce` or `auth` brings another credential; `true` uses it
	* anyway). Default: on; `false` ignores the page.
	*/
	wordpress?: boolean;
	/** WordPress cookie auth: the REST nonce; sent as `X-WP-Nonce` with `credentials: "same-origin"`. */
	nonce?: string;
	fetch?: typeof fetch;
	/** Extra headers on every request (e.g. `Authorization: Basic ...` for application passwords). They win over the above. */
	headers?: Record<string, string>;
	/** Frontend sign-in (design §6.2). */
	auth?: AuthOptions;
	/** Live updates for `subscribe` and `watch`. */
	realtime?: RealtimeOptions;
}
export interface AuthOptions {
	/** The spacepress-identity OIDC issuer (`https://x.test/identity`). Default: `issuer` from `GET /auth/config`. */
	issuer?: string;
	/** The registered application's client id. */
	clientId?: string;
	/** Where the issuer sends the browser back (the page that calls `handleCallback()`). */
	redirectUri?: string;
	/** Where tokens live: in memory (default) or `sessionStorage` under `spacepress.auth:<base url>`. */
	storage?: "memory" | "session";
	/** A write rejected as unauthenticated while signed out starts a guest session and is retried once. */
	guests?: boolean;
}
/** RFC 9457 problem document, as the runtime sends it. */
export interface Problem {
	type: string;
	title: string;
	status: number;
	code: string;
	detail: string;
	pointer?: string;
}
/** Thrown for every non-2xx response; the fields are the problem document. Network failures: status 0, code "network". */
export declare class SpacePressError extends Error {
	readonly status: number;
	readonly code: string;
	readonly detail: string;
	readonly title: string;
	readonly type: string;
	readonly pointer?: string;
	constructor(problem: Problem);
}
export declare function createClient(options?: ClientOptions): Client;
/**
* Runs `read` now and again whenever one of `collections` (schema keys) changes, while `client`'s
* transport is live, or on its polling interval otherwise. For reads a `subscribe` can't express:
* an action's result, a global. Returns a function that stops watching.
*/
export declare function watch<T>(client: Client, collections: readonly CollectionKey[], read: () => Promise<T>, onResult: (value: T) => void, onError?: (error: SpacePressError) => void): () => void;
export {};
