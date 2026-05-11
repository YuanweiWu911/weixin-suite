---
name: weixin-inbox
description: Manage the local fallback inbox for WeChat messages
user-invocable: true
argument-hint: "[list/export/copy [--all] [--limit N] | status | ack ID... | ack-all]"
---

# WeChat Inbox

Run from the plugin root directory as a single command.

If the user provides no argument, default to:

```bash
cd "${CLAUDE_PLUGIN_ROOT:-$(dirname $(dirname $0))}" && bun install --no-summary 1>&2 && bun src/cli-inbox.ts list
```

If the user provides arguments, append them directly:

```bash
cd "${CLAUDE_PLUGIN_ROOT:-$(dirname $(dirname $0))}" && bun install --no-summary 1>&2 && bun src/cli-inbox.ts <ARGUMENTS>
```

Supported commands:

- `list` shows unread messages by default
- `list --all` shows read and unread messages
- `list --limit N` limits how many messages are shown
- `export` formats messages into a paste-ready text block
- `copy` copies the export text to the Windows clipboard
- `status` shows unread and total counts
- `ack <ID...>` marks specific messages as read
- `ack-all` marks all unread messages as read

Do not show private absolute file paths unless the user explicitly asks for them.

