#!/usr/bin/env bun

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface PendingReply {
  id: string;
  inboxId: string;
  fromUserId: string;
  contextToken: string;
  originalText: string;
  replyText: string;
  rawOutput: string;
  status: "pending" | "approved" | "rejected" | "sent" | "failed";
  createdAt: string;
}

function parseArgs(): { command: string; targetId: string; projectRoot: string } {
  const args = process.argv.slice(2);
  let projectRoot = process.cwd();
  const positional: string[] = [];

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--project-root") {
      const value = args[i + 1];
      if (!value) throw new Error("Missing value for --project-root");
      projectRoot = value;
      i++;
      continue;
    }
    positional.push(arg);
  }

  return {
    command: positional[0] || "list",
    targetId: positional[1] || "",
    projectRoot,
  };
}

function pendingPath(projectRoot: string): string {
  return join(projectRoot, ".claude", "wechat-auto-pending.jsonl");
}

function loadReplies(projectRoot: string): PendingReply[] {
  const filePath = pendingPath(projectRoot);
  if (!existsSync(filePath)) return [];
  const raw = readFileSync(filePath, "utf-8").trim();
  if (!raw) return [];
  return raw.split("\n").map((line) => JSON.parse(line) as PendingReply);
}

function saveReplies(projectRoot: string, replies: PendingReply[]): void {
  const filePath = pendingPath(projectRoot);
  writeFileSync(
    filePath,
    replies.map((reply) => JSON.stringify(reply)).join("\n") + (replies.length > 0 ? "\n" : ""),
    "utf-8",
  );
}

const { command, targetId, projectRoot } = parseArgs();

if (command === "list") {
  const replies = loadReplies(projectRoot);
  const active = replies.filter((reply) => reply.status !== "sent");
  if (active.length === 0) {
    process.stdout.write("No pending replies.\n");
  } else {
    let out = "";
    for (const reply of active) {
      const statLabel =
        reply.status === "approved" ? "[APPROVED]" : reply.status === "rejected" ? "[REJECTED]" : "[PENDING]";
      out += `${statLabel} ${reply.id}\n`;
      out += `  Original: ${reply.originalText}\n`;
      out += `  Reply: ${reply.replyText}\n`;
      out += `  Raw: ${reply.rawOutput.slice(0, 200)}${reply.rawOutput.length > 200 ? "..." : ""}\n\n`;
    }
    process.stdout.write(out);
  }
} else if (command === "approve") {
  if (!targetId) {
    process.stdout.write("Usage: approve <id>\n");
    process.exit(1);
  }
  const replies = loadReplies(projectRoot);
  const found = replies.find((reply) => reply.id === targetId);
  if (!found) {
    process.stdout.write(`Not found: ${targetId}\n`);
    process.exit(1);
  }
  found.status = "approved";
  saveReplies(projectRoot, replies);
  process.stdout.write(`Approved: ${targetId}\nReply: ${found.replyText}\n`);
} else if (command === "approve-all") {
  const replies = loadReplies(projectRoot);
  let count = 0;
  for (const reply of replies) {
    if (reply.status === "pending") {
      reply.status = "approved";
      count++;
    }
  }
  saveReplies(projectRoot, replies);
  process.stdout.write(`Approved ${count} replies\n`);
} else if (command === "reject") {
  if (!targetId) {
    process.stdout.write("Usage: reject <id>\n");
    process.exit(1);
  }
  const replies = loadReplies(projectRoot);
  const found = replies.find((reply) => reply.id === targetId);
  if (!found) {
    process.stdout.write(`Not found: ${targetId}\n`);
    process.exit(1);
  }
  found.status = "rejected";
  saveReplies(projectRoot, replies);
  process.stdout.write(`Rejected: ${targetId}\n`);
} else if (command === "count") {
  const replies = loadReplies(projectRoot);
  process.stdout.write(String(replies.filter((reply) => reply.status === "pending").length));
} else {
  process.stdout.write("Usage:\n  list\n  approve <id>\n  approve-all\n  reject <id>\n  count\n");
  process.exit(1);
}

