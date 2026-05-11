#!/usr/bin/env bun

import { spawnSync } from "node:child_process";

import { getInboxStatus, listInboxEntries, markAllInboxRead, markInboxRead } from "./inbox.js";

function printUsage(): void {
  console.log("Usage:");
  console.log("  bun src/cli-inbox.ts list [--all] [--limit N]");
  console.log("  bun src/cli-inbox.ts export [--all] [--limit N]");
  console.log("  bun src/cli-inbox.ts copy [--all] [--limit N]");
  console.log("  bun src/cli-inbox.ts status");
  console.log("  bun src/cli-inbox.ts ack <messageId...>");
  console.log("  bun src/cli-inbox.ts ack-all");
}

function formatTimestamp(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function parseListArgs(rawArgs: string[]): { unreadOnly: boolean; limit: number } {
  let unreadOnly = true;
  let limit = 20;

  for (let i = 0; i < rawArgs.length; i++) {
    const arg = rawArgs[i];
    if (arg === "--all") {
      unreadOnly = false;
    } else if (arg === "--limit") {
      const raw = rawArgs[i + 1];
      const parsed = raw ? Number.parseInt(raw, 10) : NaN;
      if (!Number.isFinite(parsed) || parsed < 0) {
        console.error("Invalid --limit value.");
        process.exit(1);
      }
      limit = parsed;
      i++;
    } else {
      console.error(`Unknown argument: ${arg}`);
      printUsage();
      process.exit(1);
    }
  }

  return { unreadOnly, limit };
}

function formatEntryDetails(entries: ReturnType<typeof listInboxEntries>): string {
  return entries
    .map((entry) => {
      const lines = [
        `ID: ${entry.id}`,
        `From: ${entry.fromUserId}`,
        `At: ${formatTimestamp(entry.receivedAt)}`,
        `Text: ${entry.text}`,
      ];
      if (entry.attachmentPath) {
        lines.push(`Attachment: ${entry.attachmentType || "file"} ${entry.attachmentPath}`);
      }
      return lines.join("\n");
    })
    .join("\n\n");
}

function formatExport(entries: ReturnType<typeof listInboxEntries>): string {
  const body = entries
    .map((entry, index) => {
      const lines = [
        `${index + 1}. From ${entry.fromUserId}`,
        `At: ${formatTimestamp(entry.receivedAt)}`,
        `Message ID: ${entry.id}`,
        `Content: ${entry.text}`,
      ];
      if (entry.attachmentPath) {
        lines.push(`Attachment: ${entry.attachmentType || "file"} ${entry.attachmentPath}`);
      }
      return lines.join("\n");
    })
    .join("\n\n");

  return ["WeChat inbox messages", "", body].join("\n");
}

const args = process.argv.slice(2);
const command = args[0] || "list";

switch (command) {
  case "status": {
    const status = getInboxStatus();
    console.log(`Unread: ${status.unread}`);
    console.log(`Total: ${status.total}`);
    break;
  }

  case "list": {
    const { unreadOnly, limit } = parseListArgs(args.slice(1));
    const entries = listInboxEntries({ unreadOnly, limit });
    if (entries.length === 0) {
      console.log(unreadOnly ? "No unread WeChat messages." : "No WeChat messages.");
      break;
    }

    console.log(formatEntryDetails(entries));
    break;
  }

  case "export": {
    const { unreadOnly, limit } = parseListArgs(args.slice(1));
    const entries = listInboxEntries({ unreadOnly, limit });
    if (entries.length === 0) {
      console.log(unreadOnly ? "No unread WeChat messages." : "No WeChat messages.");
      break;
    }

    console.log(formatExport(entries));
    break;
  }

  case "copy": {
    const { unreadOnly, limit } = parseListArgs(args.slice(1));
    const entries = listInboxEntries({ unreadOnly, limit });
    if (entries.length === 0) {
      console.log(unreadOnly ? "No unread WeChat messages." : "No WeChat messages.");
      break;
    }

    const text = formatExport(entries);
    const result = spawnSync("clip", {
      input: text,
      encoding: "utf-8",
      shell: true,
    });

    if (result.status !== 0) {
      console.error(result.stderr || "Failed to copy inbox export to clipboard.");
      process.exit(result.status || 1);
    }

    console.log(`Copied ${entries.length} message(s) to clipboard.`);
    break;
  }

  case "ack": {
    const ids = args.slice(1);
    if (ids.length === 0) {
      console.error("Specify at least one message ID.");
      printUsage();
      process.exit(1);
    }

    const count = markInboxRead(ids);
    console.log(`Marked ${count} message(s) as read.`);
    break;
  }

  case "ack-all": {
    const count = markAllInboxRead();
    console.log(`Marked ${count} unread message(s) as read.`);
    break;
  }

  case "help":
  case "--help":
  case "-h":
    printUsage();
    break;

  default:
    console.error(`Unknown command: ${command}`);
    printUsage();
    process.exit(1);
}

