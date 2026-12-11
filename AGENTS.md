# Marsquakes - AGENTS.md

This is the one instruction file that applies to the whole repository. It is
deliberately short: it carries the rules that must never be missed plus a routing
table that names the deeper file for each kind of task.

- **Layer 1 — this file**: cross-platform rules, commands, and the map.
- **Layer 2 — `apps/<platform>/AGENTS.md`**: platform-specific rules. They
  inherit this file and must not restate it.
- **Layer 3 — `.agents/references/`**: the reasoning and failure modes behind
  expensive decisions. Read the one file your task needs; do not preload all of
  them.

When a platform file and this file conflict, **this file wins** — fix the platform
file instead of forking the rule. Tool-specific entry points (`CLAUDE.md`,
`GEMINI.md`) are one-line pointers back here; never maintain a second full copy
of the guidance.

## Project Overview

- **Project Name**: Marsquakes — the only product/brand name. It must be used in
  every user-facing string, document, title, package metadata and generated
  artifact. The legacy name `RubyAlbum` must never appear anywhere, not even as a
  placeholder or example.
- **Multi-platform Project**: Android / iOS / Web / API / Windows / Linux / macOS
  / Desktop
- **Monorepo Tools**: pnpm workspace + Turborepo
- **Platform Configuration**: `platforms.json` defines enabled platforms and tech
  stacks; every command derives its work from that file.

## Start here: route your task

| If the task touches … | Read, in this order |
|-----------------------|---------------------|
| any code in `apps/` | this file → that platform's `AGENTS.md` |
| `docs/` (the public site) | this file → [`docs/AGENTS.md`](docs/AGENTS.md) |
| toolchains, `mars init`, `platforms.json` | this file → [`.agents/references/toolchains.md`](.agents/references/toolchains.md) |
| Docker, compose, `.env*`, build args | this file → [`.agents/references/docker.md`](.agents/references/docker.md) |
| `.agents/skills/marsquakes-setup/**` or the bootstrap workflow | this file → [`.agents/references/bootstrap-contract.md`](.agents/references/bootstrap-contract.md) |
| the landing page, icons, i18n plumbing, docs deploy | this file → [`docs/AGENTS.md`](docs/AGENTS.md) → [`.agents/references/docs-site.md`](.agents/references/docs-site.md) |
| the CLI or what `mars create` generates | this file → [`packages/mars-cli/README.md`](packages/mars-cli/README.md) |

Reading a reference file is not a substitute for reading the files you are about
to edit.

## Non-negotiables

1. **Identity.** Spell the project name exactly as `package.json` and
   `platforms.json` do, in every user-facing string, document title and package
   field. Never introduce the legacy name `RubyAlbum`, and never rename the
   product in passing.
2. **Placement.** Internal design documents, PRDs, task notes and API documents
   go in `.docs/` (`task/`, `api/`). Published pages go in `docs/content/` and
   must be registered in `docs/sidebars.ts`. Design assets go in `design/`.
   Temporary files go in the system temp directory. Nothing is created directly
   in the repository root.
3. **pnpm only.** Never use `npm`, `npx` or `yarn` in scripts, documentation or
   CI. The equivalents are `pnpm add`, `pnpm dlx` and `pnpm run`.
4. **Read before you write.** Read this file and the nearest platform
   `AGENTS.md`. Read the existing code before proposing changes; do not create
   files unless they are necessary.
5. **One logical change.** Keep unrelated work out of the change set. Code and
   the documentation describing it land in the same commit — a CLI change
   without its README update is an incomplete change.
6. **Verify before saying done.** Run the relevant command and report its actual
   result. Never claim success from a plan or from reading the code alone.
7. **Restart what you changed.** After touching the backend API or the web
   admin — code, config, dependencies or schema — restart `apps/api` and
   `apps/web-admin` before finishing, so verification runs against fresh
   processes.
8. **Show every platform in commands.** Any example that differs per operating
   system must present all supported variants: `<Tabs>` with `groupId="os"`,
   `value="unix"|"windows"` in the docs site; consecutive fenced blocks with bold
   platform labels everywhere else. Identical commands get one block, not a
   switcher; never drop a platform to keep things symmetrical; the sentence above
   the group stays platform-neutral. Never invent a command — trace it to
   `references/install-matrix.md` in the setup skill.
9. **Never commit secrets.** Use `.env`; keep `.env.example` and
   `.env.example.cn` as the tracked templates.
10. **Derive, do not guess.** `mars init` installs only the toolchains
    `platforms.json` implies. Docker being installed never means the API runs in
    a container — `--docker` is the user's explicit choice. CI never
    hand-installs JDK, Maven or Rust. See
    [`.agents/references/toolchains.md`](.agents/references/toolchains.md).
11. **Do not "clean up" load-bearing pins.** The glibc-pinned base images and
    `css.preprocessorMaxWorkers: 0` in `apps/web-admin` exist for reasons
    documented in [`.agents/references/docker.md`](.agents/references/docker.md).
12. **Skill and bootstrap CI are one contract.** A semantic edit to
    `.agents/skills/marsquakes-setup/**` requires the matching change to
    `.github/workflows/mars-bootstrap.yml` in the same commit, and vice versa.
    See
    [`.agents/references/bootstrap-contract.md`](.agents/references/bootstrap-contract.md).

## Repository map

```
Marsquakes/
├── apps/                    # Platform applications
│   ├── android/  ios/       # Mobile
│   ├── windows/  linux/  macos/  desktop/   # Desktop (desktop = Tauri)
│   ├── web/                 # Web client
│   ├── web-admin/           # Web admin
│   └── api/                 # Backend API
├── packages/                # Shared packages
│   ├── tsconfig/  eslint-config/
│   └── mars-cli/            # CLI scaffolding tool (command: `mars`)
├── docs/                    # Public documentation site (Docusaurus)
│   └── content/             # Published Markdown pages
├── .docs/                   # Internal design documents (never published)
│   ├── task/                # Tasks, PRDs
│   └── api/                 # API interface documents
├── .agents/
│   ├── skills/              # Agent skills (marsquakes-setup)
│   └── references/          # Deep-dive engineering notes (this repository's)
├── design/                  # Design drafts, images, cutouts
├── scripts/                 # Initialization and tool scripts
├── platforms.json           # Enabled platforms and tech stacks
├── pnpm-workspace.yaml      # pnpm workspace configuration
├── turbo.json               # Turborepo pipeline
└── package.json             # Top-level command entry
```

## Commands

Run from the repository root unless a line says otherwise.

| Command | What it does |
|---------|--------------|
| `mars create <name>` | Scaffold a new project from this template |
| `mars update` | Refresh `AGENTS.md`, `.agents/` and build wiring from the template |
| `mars dev` | Start every enabled platform (or `--platform <name>`) |
| `mars build` | Build every enabled platform (or `--platform <name>`) |
| `mars init` | Install workspace deps + the toolchain `platforms.json` implies |
| `mars clean` | Remove build artifacts |
| `pnpm install` | Install workspace dependencies |
| `pnpm dev` / `pnpm build` | Turborepo tasks for npm workspaces |
| `pnpm dev:docs` | Docs dev server; installs `docs/` dependencies on first run |
| `pnpm check:env` | Verify the two `.env` templates have not drifted |

Add `--docker` to `mars dev` / `mars build` to run in a container; see
[`.agents/references/docker.md`](.agents/references/docker.md). Add `--lang en|zh`
to switch CLI output.

To test the CLI without installing it, run
`node packages/mars-cli/bin/mars.js create <name> --from .` from the repository
root.

`docs/` is a standalone package and **not** a workspace member: run its scripts as
`pnpm -C docs <script>`, never `pnpm --filter docs`.

`pnpm-workspace.yaml` defines the npm workspace members (`apps/web`,
`packages/*`). A new npm sub-project goes under `packages/` or is declared there;
native platforms keep their own toolchains and are not managed by Turborepo.

## Platform configuration

`platforms.json` is the single input every command derives from:

```jsonc
{
  "platforms": {
    "mobile": { "android": { "enabled": true, "dir": "apps/android" } },
    "desktop": { "desktop": { "enabled": true, "dir": "apps/desktop" } },
    "web": { "web": { "enabled": true, "dir": "apps/web" } },
    "api": { "api": { "enabled": true, "dir": "apps/api" } }
  },
  "docs": {
    "site_dir": "docs",
    "site_content_dir": "docs/content",
    "internal_dir": ".docs"
  }
}
```

`docs/` is **not** a platform: it describes the project instead of being a
shippable target, so it sits in the separate top-level `docs` section, is not a
pnpm workspace member, and is untouched by `mars dev` / `mars build` / `turbo`.

When adding a platform: update `platforms.json` → create `apps/<platform>/` →
create its `AGENTS.md` → update the table below → register it in the docs platform
matrix and the landing-page platform strip.

## Platform-specific AGENTS.md

| Platform | File |
|----------|------|
| Android | [apps/android/AGENTS.md](apps/android/AGENTS.md) |
| iOS | [apps/ios/AGENTS.md](apps/ios/AGENTS.md) |
| Windows | [apps/windows/AGENTS.md](apps/windows/AGENTS.md) |
| Linux | [apps/linux/AGENTS.md](apps/linux/AGENTS.md) |
| macOS | [apps/macos/AGENTS.md](apps/macos/AGENTS.md) |
| Desktop | [apps/desktop/AGENTS.md](apps/desktop/AGENTS.md) |
| Web | [apps/web/AGENTS.md](apps/web/AGENTS.md) |
| Web Admin | [apps/web-admin/AGENTS.md](apps/web-admin/AGENTS.md) |
| API | [apps/api/AGENTS.md](apps/api/AGENTS.md) |

The documentation site follows the same convention without being a platform:
[docs/AGENTS.md](docs/AGENTS.md).

## How to work here

- **Plan before a multi-file change.** State what will change and where. Ask when
  the request is ambiguous or a rule forbids the obvious implementation; do not
  guess around a constraint.
- **Make the smallest change that satisfies the request.** No drive-by
  refactors, renames, dependency bumps or "improvements" that were not asked for.
- **Follow the file you are in.** Match its style, naming and libraries. Comments
  are written in English, including Dockerfiles, compose files and configuration.
- **Keep the layers honest.** A new cross-platform rule goes here; a platform
  detail goes in that platform's `AGENTS.md`; the long "why" goes in
  `.agents/references/`. Do not duplicate a rule into a second home.
- **Report deviations.** If a constraint forces a different implementation, say
  so and explain the trade-off rather than silently diverging.

### Definition of done

Before you finish, all of the following must be true:

- [ ] The requested change is complete and nothing unrelated was touched.
- [ ] The relevant build/test/lint command was run and its result is quoted.
- [ ] Documentation, `AGENTS.md` files and reference files are updated in the
      same change if they describe what changed.
- [ ] Any long-running service the change affects was restarted.
- [ ] No secrets, `.env` files or build artifacts were added to Git.

## Commits and branches

Commit messages **must be English**, conventional commits, one logical change:

```
<type>(<scope>): <subject>

<body wrapped at 72 characters>
```

Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`,
`perf`, `ci`, `revert`. Subject: imperative mood, under 50 characters, no
trailing period.

`main` is the release branch and is never committed to directly. Integrate on
`develop`, or on a short-lived `feature/xxx` / `fix/xxx` branch cut from it, then
open a pull request from `develop` into `main`. PR titles and descriptions are in
English and state what changed and why.

## Versioning

The next version is derived from the published tags, never chosen by feel. One
number covers `packages/mars-cli/package.json`, the `CHANGELOG.md` heading and
the pushed tag.

**1. Read the latest tag from the remote.**

```bash
git fetch --tags origin
git ls-remote --tags --sort='-v:refname' origin
```

Take the first entry shaped like `x.y.z` and ignore the `^{}` lines that
annotated tags add next to their peeled commit. Use `ls-remote`, not
`git describe`: the sandbox is usually a shallow clone that cannot walk back to
old tags, and the release is triggered by the pushed tag rather than by local
history. Tags carry no `v` prefix, so they match the `version` field and the
`CHANGELOG.md` heading verbatim.

**2. Pick the increment from the change.**

| Change | Increment | Example |
|--------|-----------|---------|
| fix, refactor, docs | patch `x.y.z+1` | 0.1.0 → 0.1.1 |
| new feature | minor `x.y+1.0` | 0.1.0 → 0.2.0 |
| breaking change to a public API | major `x+1.0.0` | 0.1.0 → 1.0.0 |

**3. Keep the three in step.** `version` in
[`packages/mars-cli/package.json`](packages/mars-cli/package.json), the
`## [x.y.z] - YYYY-MM-DD` heading in [`CHANGELOG.md`](CHANGELOG.md) and the git
tag must be identical; a mismatch is a bug, not a convention.

### Releasing

Once the number is fixed, the release runs in this order — it cannot be
reordered:

1. Update `CHANGELOG.md` and the version in `packages/mars-cli/package.json`.
2. Commit `chore(release): x.y.z` and push `develop`.
3. Open a pull request from `develop` into `main` and merge it.
4. Tag that merge commit and push the tag. `release.yml` then publishes
   `@marsquakes/cli` to npm and creates the GitHub Release, using the matching
   `CHANGELOG.md` section as its notes. The docs site is deployed separately by
   `deploy-docs.yml` on every push to `main`, so the release workflow does not
   build it.

Never change the version in `packages/mars-cli/package.json` or `CHANGELOG.md`
on your own initiative — only when the user explicitly asks for a release.

## Where the detail lives

| Topic | File |
|-------|------|
| Toolchain derivation, ownership split, install routes | [`.agents/references/toolchains.md`](.agents/references/toolchains.md) |
| Dockerfile variants, compose layering, build-time env, base-image pins | [`.agents/references/docker.md`](.agents/references/docker.md) |
| Setup skill ↔ bootstrap CI contract and version-floor homes | [`.agents/references/bootstrap-contract.md`](.agents/references/bootstrap-contract.md) |
| Docs site structure, i18n, icons, deployment | [`.agents/references/docs-site.md`](.agents/references/docs-site.md) |
| Page-writing rules for the public site | [`docs/AGENTS.md`](docs/AGENTS.md) |
| CLI commands, flags and generated output | [`packages/mars-cli/README.md`](packages/mars-cli/README.md) |
| Per-OS install commands and version floors | `.agents/skills/marsquakes-setup/references/install-matrix.md` |
