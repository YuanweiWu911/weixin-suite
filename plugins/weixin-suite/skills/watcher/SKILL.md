---
name: weixin-watcher
description: Run the WeChat watcher (manual start/stop) for the current project
user-invocable: true
argument-hint: "[status | start | stop | run-once]"
---

# WeChat Watcher (manual)

Run from the plugin root directory:

```bash
cd "${CLAUDE_PLUGIN_ROOT:-$(dirname $(dirname $0))}" && bun install --no-summary 1>&2 && bun src/cli-watcher.ts <ARGUMENTS>
```

