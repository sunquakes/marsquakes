---
id: conventions
title: 规范
sidebar_position: 6
---

# 规范

这些是 `mars create` 生成的每个项目都内置的约定。权威版本随项目一起交付，是一组体量
很小的智能体指令文件 —— 根目录的 `AGENTS.md` 是入口 —— 本页是面向站点读者的镜像。

## 目录规则

- **内部设计文档**放 `.docs/` —— 接口文档放 `.docs/api/`，任务与 PRD 放
  `.docs/task/`。该目录刻意以点号开头：它是内部工程资料，不会被发布。
- **对外发布的页面**放 `docs/content/`，即文档站点的内容目录。
- **设计资源**（设计稿、图片、切图）放 `design/`。
- **平台代码**放 `apps/<platform>/`；共享 npm 包放 `packages/`。
- **智能体指令**放 `AGENTS.md`（仓库根目录与各平台目录）和 `.agents/references/`；
  可复用的智能体技能放 `.agents/skills/`。
- 文档与设计文件都不得放在仓库根目录。临时文件请放系统临时目录，不要污染项目树。

## 智能体指令

规则是分层的，智能体只加载当前任务真正需要的那一层：

| 层级 | 文件 | 内容 |
| ---- | ---- | ---- |
| 1 | `AGENTS.md` | 跨平台硬规则、命令速查，以及“任务 → 该读哪个文件”的路由表 |
| 2 | `apps/<platform>/AGENTS.md` | 平台专属规则；继承第 1 层 |
| 3 | `.agents/references/*.md` | 昂贵决策背后的原因与故障模式，按需读取 |

`AGENTS.md` 是与厂商无关的入口；各家工具专属的文件只是指向它的一行指针。平台文件与
根文件冲突时，以根文件为准。新规则放在能覆盖它的最窄一层，长解释写进
`.agents/references/`，不要让根文件无限膨胀。

`.agents/skills/` 存放可复用的智能体技能。`marsquakes-setup` 负责安装并验证宿主机
工具链，同时也是引导 CI 执行的可执行规范。

## 文档站点

`docs/` 是一个 Docusaurus 站点，页面存放在它自己的 `content/` 子目录中，使站点配置
与正文互不混杂。由此带来几点实际影响：

- 新增页面：在 `docs/content/` 下创建 Markdown 文件，并把它的 id 加入
  `docs/sidebars.ts`。未登记在其中的文件不会被发布。
- 内部任务拆解与接口文档完全不属于站点，它们位于 `.docs/`。
- 中文译文位于
  `docs/i18n/zh-Hans/docusaurus-plugin-content-docs/current/`，
  文件名与英文原文一一对应。译文树镜像的是 `content/` 的**内容**，因此没有多出一层
  `content/`。
- 界面文案在 `docs/i18n/zh-Hans/code.json` 中翻译；可用
  `pnpm -C docs write-translations --locale zh-Hans` 重新生成骨架。

该站点**不是平台**。平台指的是可交付的应用目标，而文档描述的是这个项目本身，而不是
项目交付的某个目标产物。因此 `docs/` 不在 `platforms.json` 的 `platforms` 之内 ——
它被声明在单独的顶层 `docs` 段中 —— 也不是 pnpm workspace 成员。这样可以让 Docusaurus
庞大的依赖树不进入根 lockfile，也不进入 Turborepo 的任务图，代价是 `pnpm --filter docs`
无法解析。在仓库根目录用 `pnpm -C docs <script>` 运行它的脚本，`-C` 只是切换目录，
不走 workspace 解析。

## 提交信息

提交信息**必须使用英文**，并遵循 conventional commits：

```
<type>(<scope>): <subject>

<body>

<footer>
```

允许的类型：`feat`、`fix`、`docs`、`style`、`refactor`、`test`、`chore`、
`perf`、`ci`、`revert`。

容易出错的几点：

- 使用祈使语气 —— 写 “Add”，不要写 “Added” 或 “I added”。
- 首行不超过 50 字符，结尾不加句号，首字母大写。
- 首行与正文之间空一行；正文按 72 字符换行。
- 正文同样必须是英文，包括列表项。
- 一个提交只做一件逻辑上的事，不要混入无关改动。

## 分支

`main` 是发布分支，任何人都不直接向其提交。日常集成在 `develop` 上进行，或从它切出
短命的 `feature/xxx` / `fix/xxx` 分支，完成后向 `main` 发起 pull request。改动通过
评审与 CI 之后才进入 `main`，而不是靠推送。

## 代码风格

- **代码注释统一使用英文**，包括 Dockerfile、compose 文件，以及
  `docusaurus.config.ts` 这类配置文件。
- 遵循你正在编辑的文件已有的约定 —— 风格、命名，以及它已经依赖的库。
- 每个平台目录都有自己的 `AGENTS.md`，记录该平台的专属规范；改动前请先阅读。

## 忽略文件

`.idea/`、`.gradle/`、`local.properties`、`node_modules/`、`dist/`、`.turbo/`、
`.docusaurus/`、`/docs/build` 与 `.env` 均已加入 gitignore。注意构建产物是
按精确路径忽略的，而不是用裸的 `build/` 规则，因为 `apps/web-admin/build/` 是被
纳入版本管理的源码（Vite 构建配置）。切勿提交密钥 —— 请使用 `.env`，并把
`.env.example` 与 `.env.example.cn` 作为带说明的模板保留。被忽略的只有 `.env` 本身
（精确规则，不是 `.env*`），所以两份模板都是纳入版本管理的。
