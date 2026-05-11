#!/usr/bin/env bun

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { spawn, spawnSync } from "node:child_process";

import { runOnce } from "./watcher/watcher.js";

function parseArgs(): { command: string; projectRoot: string; pollMs: number } {
  const args = process.argv.slice(2);
  const positional: string[] = [];
  let projectRoot = process.cwd();
  let pollMs = 8000;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--project-root") {
      const value = args[i + 1];
      if (!value) throw new Error("Missing value for --project-root");
      projectRoot = value;
      i++;
      continue;
    }
    if (arg === "--poll-ms") {
      const value = args[i + 1];
      if (!value) throw new Error("Missing value for --poll-ms");
      pollMs = Number.parseInt(value, 10);
      i++;
      continue;
    }
    positional.push(arg);
  }

  return {
    command: positional[0] || "status",
    projectRoot,
    pollMs,
  };
}

function pluginRoot(): string {
  return process.env.CLAUDE_PLUGIN_ROOT || join(import.meta.dir, "..");
}

function watcherPidPath(projectRoot: string): string {
  return join(projectRoot, ".claude", "weixin-watcher.pid");
}

function isRunning(pid: number): boolean {
  const result = spawnSync(
    "powershell.exe",
    [
      "-NoProfile",
      "-Command",
      `Get-Process -Id ${pid} -ErrorAction SilentlyContinue | Out-Null; if ($?) { exit 0 } else { exit 1 }`,
    ],
    {
      encoding: "utf-8",
      timeout: 15000,
      env: process.env,
    },
  );
  return result.status === 0;
}

function readPid(projectRoot: string): number | null {
  const filePath = watcherPidPath(projectRoot);
  if (!existsSync(filePath)) return null;
  const raw = readFileSync(filePath, "utf-8").trim();
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

function writePid(projectRoot: string, pid: number): void {
  const filePath = watcherPidPath(projectRoot);
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, String(pid), "utf-8");
}

function clearPid(projectRoot: string): void {
  const filePath = watcherPidPath(projectRoot);
  if (existsSync(filePath)) rmSync(filePath, { force: true });
}

function printUsage(): void {
  console.log("Usage:");
  console.log("  bun src/cli-watcher.ts status [--project-root PATH]");
  console.log("  bun src/cli-watcher.ts run-once [--project-root PATH]");
  console.log("  bun src/cli-watcher.ts run-loop [--project-root PATH] [--poll-ms N]");
  console.log("  bun src/cli-watcher.ts start [--project-root PATH]");
  console.log("  bun src/cli-watcher.ts stop [--project-root PATH]");
}

async function runLoop(pollMs: number): Promise<void> {
  while (true) {
    runOnce();
    await new Promise((resolve) => setTimeout(resolve, pollMs));
  }
}

const { command, projectRoot, pollMs } = parseArgs();

switch (command) {
  case "status": {
    const pid = readPid(projectRoot);
    if (!pid) {
      console.log("stopped");
      process.exit(0);
    }
    if (!isRunning(pid)) {
      clearPid(projectRoot);
      console.log("stopped");
      process.exit(0);
    }
    console.log(`running pid=${pid}`);
    process.exit(0);
  }

  case "run-once": {
    const result = runOnce();
    console.log(JSON.stringify(result));
    process.exit(0);
  }

  case "run-loop": {
    await runLoop(pollMs);
    process.exit(0);
  }

  case "start": {
    const existingPid = readPid(projectRoot);
    if (existingPid && isRunning(existingPid)) {
      console.log(`running pid=${existingPid}`);
      process.exit(0);
    }

    const child = spawn(
      process.execPath,
      [
        "run",
        "--cwd",
        pluginRoot(),
        "--silent",
        "src/cli-watcher.ts",
        "run-loop",
        "--project-root",
        projectRoot,
        "--poll-ms",
        String(pollMs),
      ],
      {
        detached: true,
        stdio: "ignore",
        windowsHide: true,
        env: {
          ...process.env,
          CLAUDE_PLUGIN_ROOT: pluginRoot(),
        },
      },
    );

    child.unref();
    if (!child.pid) {
      console.error("failed to start watcher");
      process.exit(1);
    }
    writePid(projectRoot, child.pid);
    console.log(`running pid=${child.pid}`);
    process.exit(0);
  }

  case "stop": {
    const pid = readPid(projectRoot);
    if (!pid) {
      console.log("stopped");
      process.exit(0);
    }
    if (!isRunning(pid)) {
      clearPid(projectRoot);
      console.log("stopped");
      process.exit(0);
    }
    spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], {
      encoding: "utf-8",
      timeout: 15000,
      env: process.env,
    });
    clearPid(projectRoot);
    console.log("stopped");
    process.exit(0);
  }

  case "help":
  case "--help":
  case "-h":
    printUsage();
    process.exit(0);

  default:
    console.error(`Unknown command: ${command}`);
    printUsage();
    process.exit(1);
}
