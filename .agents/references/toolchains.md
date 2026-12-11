# Toolchains — derived, not pre-provisioned

Read this when you touch `mars init`, `platforms.json`, `TOOL_SPECS` /
`PLATFORM_TOOLCHAIN` in `packages/mars-cli/bin/mars.js`, the setup skill, or the
bootstrap workflow.

The binding rules are in the root [`AGENTS.md`](../../AGENTS.md). This file holds
the reasoning behind them, so the root file can stay short and every agent does
not have to re-derive the design.

`mars init` reads `platforms.json` and installs **only** the language toolchains
the enabled platforms actually need. A web-only project downloads no JDK, no
Maven and no Rust. This is deliberate, and the reasoning below is recorded here
because the opposite design — install everything once, up front — looks tidier
and will otherwise be reintroduced as a "simplification".

**Whoever holds the information makes the decision.** Installing every toolchain
up front is not really a choice; it is what you are forced into when the
information does not exist yet. Before `mars create` has run there is no
`platforms.json`, so nothing on the machine can know whether the user is about to
build a desktop app or a REST API — an up-front installer can only guess, and it
guesses by installing the union of everything. After `mars create`, the project
states its own platform set, so `requiredTools(platforms)` **derives** the answer
instead. That is the whole difference: derivation versus guessing.

**An up-front install is a snapshot that is only correct on the day it ran.**
Enable `desktop` three months later and the original install decision becomes
retroactively wrong, with no mechanism anywhere to notice. `mars init` is
idempotent and re-derives from the current `platforms.json`, so the fix is to run
it again. Prefer this shape for anything environment-related: describe what
should be true now, do not replay what was done once.

**The trigger point is not "as late as possible".** Installing a JDK from inside
`gradle build` would be more on-demand still, and it would be wrong: the user
believes they are compiling code, so a download stall or a network failure
surfaces as a mysterious compile error. `mars init` is the trigger because it is
the first moment where **the information suffices** (`platforms.json` exists) and
**the user still considers themselves to be preparing**. Both conditions matter;
either one alone picks the wrong moment.

Consequences that are costs, not bugs, and must not be "fixed" by moving the
install earlier:

- **Failures surface later.** A missing toolchain now fails during `mars init`
  rather than during environment setup. Keep `mars init`'s output explicit about
  what it is installing, so the delay is legible.
- **More points that need the network.** On-demand install assumes connectivity
  at project-init time. See the exceptions below for when that assumption breaks.
- **`PATH` needs a new shell.** A child process cannot mutate its parent shell's
  environment — the inherited block is a snapshot — so after `mise` installs a
  toolchain, `mars init` tells the user to open a new terminal. The `JAVA_HOME`
  caution in the docs is a downstream symptom of this, not a defect.

**Where up-front installation is the correct answer.** Three cases, unified by
the fact that the information already exists beforehand, so nothing is being
guessed:

| Case | Why up front wins |
|------|-------------------|
| CI runners and Docker base images | The platform set is fixed by the image's purpose, and baking toolchains into a layer makes the build cache work and needs zero network at run time |
| Offline / air-gapped or intranet-only machines | On-demand install assumes it can reach the network at init time; here it cannot |
| Uniform fleet or teaching machines | Per-machine variation is the thing being eliminated, not a property worth preserving |

Note that this is the same principle, not an exception to it: in all three the
decision is made where the information lives. The Dockerfiles in this repository
therefore install their toolchains in the image, and are right to.

**Ownership split.** Five categories, decided by who knows what:

| Tools | Decided by | Installed at |
|-------|-----------|--------------|
| Node.js, pnpm, git, `@marsquakes/cli`, `mise` | Bootstrap necessity — a Node program cannot install Node | Environment setup, before any project exists |
| Docker, Tauri system libraries | Nothing can automate them here — `mise` installs neither | Environment setup, manually, reported by `mars init` |
| Android CLI + SDK | Outside mise, but Google ships an installer — `mars init` drives both | `mars init`, the SDK packages derived from `compileSdk` |
| Docker **as a runtime choice** | **The user**, via `mars init --docker` | Never inferred: Docker being installed does not mean the API runs in a container |
| JDK, Maven, Rust | **`platforms.json`** | `mars init` |

The **Docker as a runtime choice** row is the one most often got wrong. Detecting
a working Docker and concluding the API is containerised breaks the documented
workflow where MySQL and Redis run in containers while the API stays on the host.
And `--docker` skips a host toolchain only when no other enabled platform claims
it: in an `api` + `android` project Maven is skipped but the JDK is still
installed, because Gradle runs on the host.

## Three install routes

Not every tool can be handled the same way, so `mars init` routes each one:

| Route | Tools | How |
| ----- | ----- | --- |
| Version manager | JDK, Maven, Rust | `mise use --global <pin>` |
| Official installer | Android CLI | Google's own install script, user-scoped, no admin rights |
| Report only | Docker | Named with a pointer to the install matrix; a system service is not something a version manager installs |

The set is deduplicated (`api` and `android` both want a JDK, and only one is
downloaded) and re-derived on every run, so the command is idempotent.

## One set of version floors

The floors, pins and probe commands have more than one home and all of them must
agree:

- `REQ_*` in `.agents/skills/marsquakes-setup/scripts/detect-env.sh` and
  `detect-env.ps1`
- `.agents/skills/marsquakes-setup/references/install-matrix.md`
- `TOOL_SPECS` / `PLATFORM_TOOLCHAIN` in `packages/mars-cli/bin/mars.js`

The setup skill and the bootstrap workflow are one contract; see
[bootstrap-contract.md](./bootstrap-contract.md) before editing either.
