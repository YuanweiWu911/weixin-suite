import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { getStateDir } from "./accounts.js";

export interface InboxEntry {
  id: string;
  messageId: string;
  fromUserId: string;
  receivedAt: string;
  text: string;
  contextToken?: string;
  attachmentPath?: string;
  attachmentType?: string;
}

interface InboxState {
  readMessageIds: string[];
}

function inboxPath(): string {
  return join(getStateDir(), "inbox.jsonl");
}

function inboxStatePath(): string {
  return join(getStateDir(), "inbox-state.json");
}

function loadInboxState(): InboxState {
  const p = inboxStatePath();
  if (!existsSync(p)) return { readMessageIds: [] };
  try {
    return JSON.parse(readFileSync(p, "utf-8")) as InboxState;
  } catch {
    return { readMessageIds: [] };
  }
}

function saveInboxState(state: InboxState): void {
  writeFileSync(inboxStatePath(), JSON.stringify(state, null, 2), "utf-8");
}

export function buildInboxEntryId(fromUserId: string, messageId: string): string {
  return `${fromUserId}:${messageId || "no-message-id"}`;
}

export function appendInboxEntry(
  entry: Omit<InboxEntry, "id" | "receivedAt"> & Partial<Pick<InboxEntry, "id" | "receivedAt">>,
): InboxEntry {
  const id = entry.id || buildInboxEntryId(entry.fromUserId, entry.messageId);

  const existing = loadInboxEntries().find((e) => e.id === id);
  if (existing) return existing;

  const fullEntry: InboxEntry = {
    id,
    receivedAt: entry.receivedAt || new Date().toISOString(),
    messageId: entry.messageId,
    fromUserId: entry.fromUserId,
    text: entry.text,
    contextToken: entry.contextToken,
    attachmentPath: entry.attachmentPath,
    attachmentType: entry.attachmentType,
  };

  appendFileSync(inboxPath(), JSON.stringify(fullEntry) + "\n", "utf-8");
  return fullEntry;
}

export function loadInboxEntries(): InboxEntry[] {
  const p = inboxPath();
  if (!existsSync(p)) return [];

  return readFileSync(p, "utf-8")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .flatMap((line) => {
      try {
        return [JSON.parse(line) as InboxEntry];
      } catch {
        return [];
      }
    });
}

export function listInboxEntries(options?: { unreadOnly?: boolean; limit?: number }): InboxEntry[] {
  const unreadOnly = options?.unreadOnly ?? true;
  const limit = options?.limit ?? 20;
  const entries = loadInboxEntries();
  const state = loadInboxState();
  const readIds = new Set(state.readMessageIds);

  const filtered = unreadOnly ? entries.filter((entry) => !readIds.has(entry.id)) : entries;
  const sliced = limit > 0 ? filtered.slice(-limit) : filtered;

  return sliced.reverse();
}

export function markInboxRead(ids: string[]): number {
  const entries = loadInboxEntries();
  const entryIds = new Set(entries.map((entry) => entry.id));
  const state = loadInboxState();
  const readIds = new Set(state.readMessageIds);
  let added = 0;

  for (const id of ids) {
    if (!entryIds.has(id) || readIds.has(id)) continue;
    readIds.add(id);
    added++;
  }

  saveInboxState({ readMessageIds: Array.from(readIds) });
  return added;
}

export function markAllInboxRead(): number {
  const unreadEntries = listInboxEntries({ unreadOnly: true, limit: 0 });
  return markInboxRead(unreadEntries.map((entry) => entry.id));
}

export function getInboxStatus(): { total: number; unread: number } {
  const entries = loadInboxEntries();
  const state = loadInboxState();
  const readIds = new Set(state.readMessageIds);
  const unread = entries.filter((entry) => !readIds.has(entry.id)).length;

  return {
    total: entries.length,
    unread,
  };
}

