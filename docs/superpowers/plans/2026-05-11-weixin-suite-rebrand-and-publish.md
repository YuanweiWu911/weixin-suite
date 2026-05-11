# Weixin Suite Rebrand & Publish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将当前 `plugins/weixin` 插件重命名为 `weixin-suite`，并对插件名称/作者/仓库信息做全域更新；补齐 README/README_CN 与 MIT License；完成 git 提交并推送到 `https://github.com/YuanweiWu911/weixin-suite.git`。

**Architecture:** 以 `plugins/weixin-suite` 作为唯一插件源目录，更新所有引用路径与元信息（`package.json`、`.claude-plugin/plugin.json`、`.codex-plugin/plugin.json`、测试与兼容转发脚本），并在插件根目录添加发布所需文档与许可证。

**Tech Stack:** git, PowerShell, Bun, GitHub CLI（可选）

---

## File Structure

- Rename: `c:\Users\len\ywwu_workspace\claude_skill_learn\plugins\weixin` → `c:\Users\len\ywwu_workspace\claude_skill_learn\plugins\weixin-suite`
- Modify: `c:\Users\len\ywwu_workspace\claude_skill_learn\plugins\weixin-suite\package.json`
- Modify: `c:\Users\len\ywwu_workspace\claude_skill_learn\plugins\weixin-suite\.claude-plugin\plugin.json`
- Modify: `c:\Users\len\ywwu_workspace\claude_skill_learn\plugins\weixin-suite\.codex-plugin\plugin.json`
- Modify: `c:\Users\len\ywwu_workspace\claude_skill_learn\test-watcher.ts`
- Modify: `c:\Users\len\ywwu_workspace\claude_skill_learn\.claude\skills\wechat-skill\weixin-inbox.ps1`
- Modify: `c:\Users\len\ywwu_workspace\claude_skill_learn\.claude\skills\wechat-skill\wechat-approve.ps1`
- Create: `c:\Users\len\ywwu_workspace\claude_skill_learn\plugins\weixin-suite\README.md`
- Create: `c:\Users\len\ywwu_workspace\claude_skill_learn\plugins\weixin-suite\README_CN.md`
- Create: `c:\Users\len\ywwu_workspace\claude_skill_learn\plugins\weixin-suite\LICENSE`

---

## Task 1: 重命名目录并更新路径引用

**Files:**
- Rename: `...\plugins\weixin` → `...\plugins\weixin-suite`
- Modify: `...\test-watcher.ts`
- Modify: `...\ .claude\skills\wechat-skill\weixin-inbox.ps1`
- Modify: `...\ .claude\skills\wechat-skill\wechat-approve.ps1`

- [ ] **Step 1: 重命名插件目录**

Run:

```powershell
git mv plugins/weixin plugins/weixin-suite
```

- [ ] **Step 2: 更新所有 `plugins/weixin` 路径引用为 `plugins/weixin-suite`**

Run:

```bash
rg -n "plugins[\\\\/](weixin)([^-]|$)" .
```

Then update matches in:
- `test-watcher.ts`（`pluginSourceRoot`）
- 旧兼容脚本（转发到 `plugins/weixin-suite/scripts/...`）

- [ ] **Step 3: 回归验证**

Run:

```bash
cd plugins/weixin-suite && bun run typecheck && bun test
```

Expected: exit code 0.

---

## Task 2: 全域更新插件元信息（name/author/repository/homepage/bugs）

**Files:**
- Modify: `...\plugins\weixin-suite\package.json`
- Modify: `...\plugins\weixin-suite\.claude-plugin\plugin.json`
- Modify: `...\plugins\weixin-suite\.codex-plugin\plugin.json`

- [ ] **Step 1: 更新 `package.json`**

Set:
- `name`: `weixin-suite`
- `repository.url`: `https://github.com/YuanweiWu911/weixin-suite.git`
- `repository.directory`: `plugins/weixin-suite`
- `homepage`: `https://github.com/YuanweiWu911/weixin-suite`
- `bugs`: `https://github.com/YuanweiWu911/weixin-suite/issues`
- `author`: `YuanweiWu911`

- [ ] **Step 2: 更新 Claude/Codex 插件元信息**

Update:
- `.claude-plugin/plugin.json` name/description/version（保持与 package.json 一致的命名）
- `.codex-plugin/plugin.json` name/description/version

- [ ] **Step 3: 搜索并替换旧仓库引用**

Run:

```bash
rg -n "qufei1993/cc-weixin|cc-weixin" .
```

Update user-facing metadata / docs references as needed.

---

## Task 3: 补齐 README 与 MIT License

**Files:**
- Create: `...\plugins\weixin-suite\README.md`
- Create: `...\plugins\weixin-suite\README_CN.md`
- Create: `...\plugins\weixin-suite\LICENSE`

- [ ] **Step 1: 写 README.md**

内容包含：
- 项目简介（WeChat channel plugin + inbox + watcher + approve）
- 安装（作为 monorepo 插件目录 `plugins/weixin-suite`）
- 常用命令（`bun run start`、`bun run inbox ...`、`bun run watcher ...`、`bun run approve ...`）
- Claude skill 使用入口（`skills/inbox`、`skills/watcher`）

- [ ] **Step 2: 写 README_CN.md**

与 README.md 对齐，中文说明。

- [ ] **Step 3: 添加 MIT License**

Create `LICENSE` with MIT text and `Copyright (c) 2026 YuanweiWu911`.

---

## Task 4: 创建 GitHub 仓库并推送

**Files:**
- Modify: git config/remotes

- [ ] **Step 1: 创建远程仓库（优先用 gh）**

Run:

```bash
gh --version
gh auth status
gh repo create YuanweiWu911/weixin-suite --public --confirm
```

- [ ] **Step 2: 提交并推送**

Run:

```bash
git status
git add plugins/weixin-suite test-watcher.ts .claude/skills/wechat-skill/weixin-inbox.ps1 .claude/skills/wechat-skill/wechat-approve.ps1
git commit -m "chore: rebrand plugin to weixin-suite"
git remote add weixin-suite https://github.com/YuanweiWu911/weixin-suite.git
git push weixin-suite HEAD:main
```

If remote exists, use `git remote set-url weixin-suite ...`.

