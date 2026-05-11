# weixin-suite

基于官方 iLink Bot API 的微信（WeChat）通道插件，用于 Claude Code / Codex，并附带：

- MCP server 桥接（`server.ts`）
- 本地兜底收件箱（`src/cli-inbox.ts`）
- 项目级 watcher 工具（`src/cli-watcher.ts`）
- 风险操作待审批队列工具（`src/cli-approve.ts`）

## 仓库结构

插件源码位于：

`plugins/weixin-suite`

## 常用命令

在插件根目录（含 `package.json`）执行：

```bash
bun install --no-summary
bun run typecheck
bun test
```

收件箱：

```bash
bun run inbox status
bun run inbox list --limit 20
bun run inbox export --all --limit 50
bun run inbox ack-all
```

Watcher：

```bash
bun run watcher status --project-root .
bun run watcher run-once --project-root .
bun run watcher start --project-root .
bun run watcher stop --project-root .
```

审批队列：

```bash
bun run approve count --project-root .
bun run approve list --project-root .
bun run approve approve <id> --project-root .
bun run approve reject <id> --project-root .
```

## License

MIT License，见 [LICENSE](./LICENSE)。

