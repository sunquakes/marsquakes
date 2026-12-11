# Docs site — deep reference

Read this when you work on the Docusaurus plumbing rather than the pages:
`src/pages/index.tsx`, `docusaurus.config.ts`, `sidebars.ts`, `i18n/`, the icon
system, deployment, or `.github/workflows/deploy-docs.yml`.

Binding page-writing rules live in [`docs/AGENTS.md`](../../docs/AGENTS.md).
This file carries the layout, the routing constraints and the deployment
details that are expensive to re-derive and rarely needed.

## Directory structure

```
docs/
├── AGENTS.md                 # Page-writing rules (read first)
├── docusaurus.config.ts      # Site config, i18n, navbar, footer, presets
├── sidebars.ts               # Explicit sidebar ids (must match front matter)
├── tsconfig.json             # Extends @docusaurus/tsconfig
├── package.json              # name: "docs", requires Node >= 22.12.0
├── content/                  # Published Markdown (the only publishable source)
│   ├── intro.md  install.md  create-project.md  platforms.md
│   ├── guide-admin-env.md  guide-admin-develop.md  guide-admin-deploy.md
│   ├── guide-desktop-env.md  guide-desktop-develop.md  guide-desktop-deploy.md
│   ├── guide-android-env.md  guide-android-develop.md  guide-android-deploy.md
│   ├── ai-intro.md
│   ├── ai-setup-agent.md  ai-setup.md  ai-agents.md  ai-start.md
│   ├── ai-admin-project.md  ai-admin-module.md  ai-admin-deploy.md
│   ├── ai-desktop-project.md  ai-desktop-module.md  ai-desktop-deploy.md
│   ├── ai-android-project.md  ai-android-module.md  ai-android-deploy.md
│   └── docker.md  cli.md  conventions.md
├── src/
│   ├── css/custom.css        # Infima variable overrides (Mars-red palette)
│   └── pages/                # Standalone React routes (outside the docs plugin)
│       ├── index.tsx         # Landing page served at `/`
│       └── index.module.css  # Scoped styles for the landing page
├── static/img/               # logo.svg, favicon.svg, social-card.svg
└── i18n/
    └── zh-Hans/
        ├── code.json                                   # React component strings (<Translate>)
        ├── docusaurus-theme-classic/
        │   ├── navbar.json                             # Navbar title / item labels
        │   └── footer.json                             # Footer column and link labels
        └── docusaurus-plugin-content-docs/
            ├── current.json                            # Sidebar category labels
            └── current/                                # Translated Markdown (same filenames as content/)
                ├── intro.md  install.md  create-project.md  platforms.md
                ├── guide-admin-env.md  guide-admin-develop.md  guide-admin-deploy.md
                ├── guide-desktop-env.md  guide-desktop-develop.md  guide-desktop-deploy.md
                ├── guide-android-env.md  guide-android-develop.md  guide-android-deploy.md
                ├── ai-intro.md
                ├── ai-setup-agent.md  ai-setup.md  ai-agents.md  ai-start.md
                ├── ai-admin-project.md  ai-admin-module.md  ai-admin-deploy.md
                ├── ai-desktop-project.md  ai-desktop-module.md  ai-desktop-deploy.md
                ├── ai-android-project.md  ai-android-module.md  ai-android-deploy.md
                └── cli.md  platforms.md  docker.md  conventions.md
```

## Routing

`src/pages/` and the docs plugin share one route namespace, so they must not
collide:

- `/` is the landing page, `src/pages/index.tsx`.
- Every published Markdown page is served under `/docs`, because
  `docusaurus.config.ts` sets `routeBasePath: '/docs'`. Do not set it back to
  `'/'` while the landing page exists — the build fails on a duplicate route.
- `content/intro.md` keeps `slug: /`, which resolves *relative to the base path*
  and therefore lands on `/docs`, making it the docs section index.
- Relative links between Markdown pages (`./cli.md`) are rewritten automatically.
  Only absolute link targets — footer `to:` entries, `href`s inside components —
  need the `/docs` prefix written out by hand.

## Internationalisation plumbing

`defaultLocale` is `en`; `zh-Hans` is the second locale, surfaced through a
`localeDropdown` navbar item.

Translation files are split by **owner**, and putting a key in the wrong file
fails silently — the string simply renders in English:

| File | Owns |
|------|------|
| `code.json` | Strings from React components, i.e. every `<Translate>` / `translate()` call in `src/pages/` |
| `docusaurus-theme-classic/navbar.json` | Navbar title, logo alt, item labels |
| `docusaurus-theme-classic/footer.json` | Footer column titles and link labels |
| `docusaurus-plugin-content-docs/current.json` | Sidebar category labels |

Never hard-code prose in `src/pages/`. Wrap it in `<Translate>` with an explicit
`id` so it can be extracted.

Regenerate the translation stubs after changing navbar/footer/categories or after
adding component strings:

```bash
pnpm -C docs write-translations --locale zh-Hans
```

Then prune the result: the command writes ~115 untranslated theme defaults into
`code.json`, adds a `version.label` to `current.json`, and freezes the current
year into `footer.json`'s `copyright`. Keep only the keys this project actually
overrides — **an omitted key falls back to the source value**, which is exactly
what the dynamic `new Date().getFullYear()` copyright needs.

## The landing page

`src/pages/index.tsx` is React, not Markdown, so a `Tabs` group there is written
with `@theme/Tabs` and `@theme/TabItem` and the code goes inside
`@theme/CodeBlock` (JSX has no fences). Because `label` is a prop rather than JSX
children, it goes through `translate({id, message})` instead of `<Translate>`;
both land in `code.json`. Reuse `groupId="os"` so a choice made on the landing
page carries into the docs.

**The banner carries no code example.** It states what the project is and points
at the two tracks — the `Quick start` section further down owns the commands, and
the AI and manual guides own the per-platform detail. A command block in the
banner had to duplicate one of them, and the copy that is not the source of truth
is the one that goes stale. Keep prose, buttons and artwork above the fold; if a
visitor needs commands, the CTA is one click away.

**Light an icon the moment its app is real.** The platform strip in
`src/pages/index.tsx` mirrors the Maturity column of `content/platforms.md`: each
target's `ready` boolean decides whether the icon is lit in its brand colour or
stays grey with a "Scaffold only" badge. "Ready" has one definition, stated in
that table — the platform builds and runs out of the box. When your work takes a
target from placeholder code to a buildable, runnable app, and not before, flip
its `ready` to `true` and change that same row's Maturity cell in
`platforms.md`, in the same change. Neither file is derived at build time, so a
finished app behind a grey icon is a missed rule, not lag the tooling will catch
up. Being enabled in `platforms.json` or having a directory reserved does not
count — enabled and scaffolded are not Ready.

Every platform-specific command must match
`.agents/skills/marsquakes-setup/references/install-matrix.md`, which is the
single source of truth for per-OS install commands and version floors. That file
also records which lines are mandatory rather than cosmetic — the `mise` shell
hook being the one that costs an hour when it is dropped.

## Icons

All decorative and UI icons come from **`react-icons`** (already a dependency).
Never hand-roll an SVG or drop an emoji in for an interface icon. Pick the set by
what the glyph represents:

- **`react-icons/si`** — Simple Icons, for brand marks (Spring Boot, Vue, Tauri,
  Android, Apple).
- **`react-icons/lu`** — Lucide, for generic UI concepts (globe, phone, bot,
  book, lightbulb, download). This is the default choice for anything that is not
  a brand.
- **`react-icons/fa`** — Font Awesome, for the handful of marks neither set
  carries well (the Windows and Tux/Linux marks).

Import the icon as a component and type a configurable icon as `IconType`, then
render it through a member expression so the icon stays data-driven:

```tsx
import type { IconType } from 'react-icons';
import { SiAndroid } from 'react-icons/si';
import { LuGlobe } from 'react-icons/lu';

// <target.icon aria-hidden="true" />
```

Every decorative icon sits on the standard **chip**: a fixed-size rounded square
whose glyph colour and faint brand wash come from two CSS custom properties —
`--mq-icon-ink` (a deepened brand colour for the glyph) and `--mq-icon-tint` (the
same brand colour at roughly 10–18% opacity). Size the glyph through `font-size`
on the chip and `width`/`height` on the inner `svg`, and give every tone a
`[data-theme='dark']` override:

```css
.chip {
  --mq-icon-ink: var(--ifm-color-emphasis-700);
  --mq-icon-tint: var(--ifm-color-emphasis-100);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.6rem;
  height: 2.6rem;
  border-radius: 0.7rem;
  color: var(--mq-icon-ink);
  background: var(--mq-icon-tint);
  font-size: 1.15rem;
}
.chip svg { width: 1.15em; height: 1.15em; }

.toneWeb {
  --mq-icon-ink: #2f6fed;
  --mq-icon-tint: rgb(47 111 237 / 0.12);
}
[data-theme='dark'] .toneWeb {
  --mq-icon-ink: #6ea8ff;
  --mq-icon-tint: rgb(110 168 255 / 0.16);
}
```

Keep colours as Infima variables or these custom properties — never hard-code a
tone directly on the component — so a palette change in `custom.css` propagates
and dark mode keeps working. Mark purely decorative glyphs `aria-hidden="true"`.

**Never use emoji as a visual icon.** Emoji render through each operating
system's emoji font, so the same character looks different on every platform, and
newer codepoints show as a tofu box on older systems (the Windows `🪟` U+1FA9F
glyph rendered as an empty square before it was replaced). SVG icon sets avoid
both problems.

Three deliberate exceptions are not violations:

- **Emoji inside fenced code blocks that transcribe real `mars` CLI output.** The
  CLI literally prints them (`packages/mars-cli/bin/mars.js` emits `🌐`, `📋`,
  `✅`, `⚠️`, `❌` and more), so a documented terminal session keeps them to stay
  faithful to what the tool prints. Do not "tidy" them — that would make the docs
  disagree with the command.
- **Typographic characters in prose.** `→`, `↑`, `↓`, `↳`, `©` and similar are
  punctuation, not emoji, and are fine in ordinary copy (for example "Start with
  the AI Guide →").
- **The custom hero artwork.** The Mars/seismograph illustration on the landing
  page is bespoke brand artwork, intentionally outside the icon system.

## Deployment

The site is published to **GitHub Pages** on the custom domain
**`marsquakes.cc`**. The repository itself stays under the `sunquakes`
organisation, so `organizationName` / `projectName` and every GitHub link
(`editUrl`, the navbar item) point at `sunquakes/marsquakes` while `url` points at
the domain. Those two are independent — do not "fix" one to match the other.

The domain is declared in **two** places, and both are required:

| Place | Consumed by | If it is wrong |
|-------|-------------|----------------|
| `url` in `docusaurus.config.ts` | Docusaurus, for absolute URLs in the sitemap, canonical tags and social metadata | The site still serves, but crawlers and shared links point at the old host |
| `docs/static/CNAME` | GitHub Pages, on every deploy | The deploy resets the custom domain and the site falls back to the `github.io` host |

`static/CNAME` is copied verbatim into the build output, which is exactly how
GitHub Pages expects the domain to be committed. It must contain the bare
hostname, no scheme and no trailing path, and be **LF-terminated with no BOM** — a
BOM makes Pages read three invisible bytes as part of the hostname and the domain
silently stops resolving.

`baseUrl` is `/`, so routes are served from the domain root (`/docs/cli`). That
is correct for a custom domain or a `<org>.github.io` **user** site. A GitHub
Pages **project** site serves from `/<repo>/` instead, so publishing there
requires setting `baseUrl` back to `/marsquakes/` — otherwise every asset and link
resolves one directory too high and the site loads without CSS. Never hard-code
the prefix into a link to work around this: use relative `.md` links in content
and `to:` (not `href:`) in the config, both of which Docusaurus rewrites with
whatever `baseUrl` is in effect.

The one place the domain is unavoidably hard-coded is the skill download command
on the `ai-setup` pages (both locales): the reader runs `curl` before they have a
checkout, so it cannot be a relative link. Update those two pages whenever the
domain changes — `pnpm -C docs build` cannot catch a stale absolute URL.

Build output goes to `docs/build`, which is gitignored by exact path — a bare
`build/` rule is deliberately avoided because `apps/web-admin/build/` is tracked
source.

### The deploy workflow

`.github/workflows/deploy-docs.yml` builds the site and publishes it with the
`actions/deploy-pages` flow (no `gh-pages` branch — the artifact is uploaded and
served directly). It is the only workflow that touches the docs site, which is
consistent with `docs/` not being a platform: `mars dev` / `mars build` / `turbo`
never see it either.

Two properties of this repository dictate the shape of the job, and both are easy
to "simplify" into a broken workflow:

- **Check out the whole repository.** `pnpm run build` is
  `pnpm run pack-skill && docusaurus build`, and `pack-skill` is
  `node ../scripts/pack-skill.js`, which reads `.agents/skills/marsquakes-setup/`.
  A sparse checkout of `docs/` cannot build. Submodules stay off: `.gitmodules`
  points `apps/desktop` at an SSH URL that would need a deploy key, and the docs
  build never reads it.
- **Install inside `docs/`.** `docs` is not a pnpm workspace member and carries
  its own `docs/pnpm-lock.yaml`, so `cache-dependency-path` and the
  `--frozen-lockfile` install both target that file. A root install resolves a
  completely different dependency set.

The remaining choices:

| Choice | Reason |
|--------|--------|
| `pnpm/action-setup` with no `version:` | It reads `packageManager` from the root `package.json`, so the pnpm version has one source of truth |
| `node-version-file: '.nvmrc'` | Same reason — the Node version is not duplicated into the workflow |
| `pnpm/action-setup` before `setup-node` | `cache: pnpm` resolves the store path by *executing* pnpm, so pnpm must already exist |
| `permissions: contents: read` at the top, widened only in the deploy job | The build job never needs a writable token |
| `cancel-in-progress` only for pull requests | An interrupted Pages deployment can leave the site serving a half-published artifact; superseded PR builds are disposable |

The build job also asserts that `docs/build/CNAME` exists and matches
`docs/static/CNAME`. Docusaurus knows nothing about the custom domain, so without
this check a lost `CNAME` would deploy successfully and take the domain down —
the failure mode described in the table above, which reports no error anywhere.

`paths:` filters restrict the workflow to the build's real inputs, which include
`scripts/pack-skill.js` and `.agents/skills/**` even though they sit outside
`docs/`. **When the build starts consuming a new path, add it to both filters** —
a missing entry does not fail the run, it skips the deploy and lets the published
site go stale silently. `workflow_dispatch` exists so a skipped deploy can always
be forced by hand.

Pull requests run the same build (including `pnpm run type-check`) but neither
upload nor deploy. That matters because `onBrokenLinks` is `'throw'`: a bad link
turns into a hard build failure, and it is much cheaper to see that on the pull
request than as a deploy that stopped updating the site.

One thing the workflow cannot do for you: the repository's
**Settings → Pages → Source must be set to "GitHub Actions"**. While it is still
on "Deploy from a branch", `deploy-pages` fails outright.
