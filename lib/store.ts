// Server-only: a small JSON file store for the proof of concept.
// One record per browser session: its LinkedIn connection and its posts.
// Lives in ./data (git-ignored). Swap for a database before real users.

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { PostRecord } from "./types";

export type LinkedInConnection = {
  kind: "linkedin";
  sub: string;
  name: string;
  email?: string;
  picture?: string;
  accessToken: string;
  expiresAt: string;
  connectedAt: string;
};

export type DemoConnection = { kind: "demo"; name: string; connectedAt: string };

export type Session = {
  id: string;
  createdAt: string;
  connection: LinkedInConnection | DemoConnection | null;
  headline?: string;
  audiences: string[];
  posts: PostRecord[];
};

type Db = { sessions: Record<string, Session> };

// Vercel's app folder is read-only; /tmp is the only writable place there.
// /tmp is per instance and wiped on restart, so data on Vercel is short-lived (demo only).
const DIR = process.env.VERCEL ? "/tmp/dryrun-data" : path.join(process.cwd(), "data");
const FILE = path.join(DIR, "store.json");

let queue: Promise<unknown> = Promise.resolve();

/** Serialize every read-modify-write so concurrent requests can't clobber each other. */
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const next = queue.then(fn, fn);
  queue = next.catch(() => undefined);
  return next;
}

async function load(): Promise<Db> {
  try {
    return JSON.parse(await readFile(FILE, "utf8")) as Db;
  } catch {
    return { sessions: {} };
  }
}

async function save(db: Db) {
  await mkdir(DIR, { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
  await rename(tmp, FILE);
}

export const DEFAULT_AUDIENCES = [
  "Recruiters and hiring managers in tech",
  "People in my field looking for their next role",
  "Founders and investors",
];

export function newSession(id: string, now: Date): Session {
  return { id, createdAt: now.toISOString(), connection: null, audiences: DEFAULT_AUDIENCES, posts: [] };
}

export function getSession(id: string): Promise<Session | null> {
  return serial(async () => (await load()).sessions[id] ?? null);
}

/** Read, change and write one session atomically. Creates it if missing. */
export function updateSession<T>(id: string, now: Date, fn: (s: Session) => T | Promise<T>): Promise<T> {
  return serial(async () => {
    const db = await load();
    const s = db.sessions[id] ?? newSession(id, now);
    const out = await fn(s);
    db.sessions[id] = s;
    await save(db);
    return out;
  });
}

export function allSessionIds(): Promise<string[]> {
  return serial(async () => Object.keys((await load()).sessions));
}
