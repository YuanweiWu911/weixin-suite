# weixin-suite

WeChat (微信) channel plugin for Claude Code / Codex via official iLink Bot API, with:

- MCP server bridge (`server.ts`)
- Local fallback inbox (`src/cli-inbox.ts`)
- Project watcher utilities (`src/cli-watcher.ts`)
- Pending approval queue tooling (`src/cli-approve.ts`)

## Development (repo layout)

This repository keeps the plugin source under:

`plugins/weixin-suite`

## Commands

From the plugin root (where `package.json` is):

```bash
bun install --no-summary
bun run typecheck
bun test
```

Inbox:

```bash
bun run inbox status
bun run inbox list --limit 20
bun run inbox export --all --limit 50
bun run inbox ack-all
```

Watcher:

```bash
bun run watcher status --project-root .
bun run watcher run-once --project-root .
bun run watcher start --project-root .
bun run watcher stop --project-root .
```

Approve queue:

```bash
bun run approve count --project-root .
bun run approve list --project-root .
bun run approve approve <id> --project-root .
bun run approve reject <id> --project-root .
```

## License

MIT License. See [LICENSE](./LICENSE).

