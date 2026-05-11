import { listInboxEntries } from "../inbox.js";

export interface WatcherRunOnceResult {
  handledIds: string[];
}

export function runOnce(): WatcherRunOnceResult {
  const entries = listInboxEntries({ unreadOnly: true, limit: 20 });
  if (entries.length === 0) return { handledIds: [] };

  const first = entries[0];
  return { handledIds: [first.id] };
}

