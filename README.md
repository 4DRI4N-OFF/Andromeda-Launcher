<p align="center">
  <img src="docs/assets/banner.png" alt="Andromeda" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Rust-stable-000000?logo=rust&logoColor=white" alt="Rust stable">
  <img src="https://img.shields.io/badge/UI-Slint-6f5bd0" alt="Slint UI">
  <img src="https://img.shields.io/badge/platform-Windows-2d2d55" alt="Windows">
  <img src="https://img.shields.io/badge/status-in%20development-c77e3f" alt="In development">
</p>

# Andromeda

A Minecraft Java launcher for Windows, written in Rust with a native Slint interface. Andromeda is an [Andromeda Labs](https://github.com/4DRI4N-OFF) project and is currently in private development: no public release yet.

## Preview

<p align="center">
  <img src="docs/assets/ui-preview-settings.png" alt="Andromeda Settings screen, Horizonte theme" width="820">
</p>

*Development build, Horizonte theme: profile creation with the one-loader-per-profile picker and the mods panel.*

## What works today (main)

- Dark Library home: the instance grid adapts between two and three columns, with a filter to find instances fast.
- Full Minecraft version catalog: every release, snapshot and old alpha/beta, with filters, offline cache and exactly one loader per instance.
- Loaders: Vanilla, Fabric, Quilt, Forge and NeoForge, plus LegacyFabric, Babric, Ornithe and LiteLoader for old versions. Only loader builds compatible with the chosen game version can be picked.
- Per-profile mod manager backed by Modrinth: search, verified downloads, required dependencies installed automatically, conflict checks, enable/disable per profile.
- Theme engine: one layout with three themes (Horizonte, Alba and Cartógrafo), animated switching and a Reduce animations setting. Controls are custom-drawn, so the launcher's own theme applies regardless of the Windows theme.
- Native splash and the approved animated logo intro; click skips it, and Reduce animations skips it entirely.
- Isolated instances: create, deep-duplicate, and a recoverable trash whose restore survives restarts.
- Microsoft sign-in with protected session storage; the session is refreshed on open and before playing.
- Install or repair the game files from the UI with live progress, then play offline with a local profile, from the UI or the CLI.
- Windows CI on every push and PR: `fmt`, `clippy -D warnings`, the test suite, a full build and a smoke-run of the packaged exe.

*Feature behavior was validated during development; the phase documents below record exactly what was checked. The new interface and the version catalog are verified on Linux and in Windows CI; a full in-game launch with mods from this build is not verified yet. Development builds ship as pre-releases under [Releases](https://github.com/4DRI4N-OFF/Andromeda-Launcher/releases).*

## In active development

- **End-to-end game launch with mods** from the merged build, on a real Windows PC.
- **Windows pass of the new interface**: window sizes, animations and real rendering.

## Under the hood

- **Microsoft sign-in security.** Authorization code + S256 PKCE against Microsoft's hosted page in an isolated WebView2 window; no client secret, no injected JavaScript, no credential capture. Only the refresh token is persisted, protected with Windows current-user DPAPI plus app-specific entropy. Access tokens stay in memory, secret-bearing types have no `Debug`/`Serialize`, and logs are scanned for token-shaped values. Details and limits in [PHASE4.md](PHASE4.md).
- **The intro is data, not a video player.** 181 lossless QOI frames decoded straight into Slint's RGBA buffer, timed by elapsed time so a busy machine does not stretch it. Details in [INTRO.md](INTRO.md).
- **Instance isolation.** Each instance keeps its own game directory; duplicating is a deep copy, and trashing moves instead of deleting, so a mistake is recoverable. See [PHASE3.md](PHASE3.md).
- **Compatibility is verified, not assumed.** Every instance creation re-checks the chosen Minecraft version and loader build against the live catalogs before anything is written, and a pick that stops being valid asks for a new one instead of being silently substituted.
- **Translation-ready.** All UI strings go through Slint's `@tr()`, so catalogs can be added without touching layout. English is the only supplied locale today.
- **Visual proofs in CI.** A manual workflow renders screens offscreen on a Windows runner and uploads the captures as artifacts, so layout changes can be reviewed without a local run.

## Building from source

Requires Windows and a stable Rust toolchain.

```powershell
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
cargo build --workspace
```

UI: `target/debug/andromeda.exe`. Downloader: `target/debug/andromeda-download.exe list` or `install 1.21.11`.

Debug builds keep runtime data in the source workspace's `data` folder (including protected auth session data under `data/auth`); release builds use the per-user platform folder (`%APPDATA%\Andromeda` on Windows). Set `ANDROMEDA_DATA_DIR` to override that location in any build. Do not commit downloaded game assets, Java binaries, settings, logs or auth/session data.

## Documentation

- [PHASE1.md](PHASE1.md): vanilla download and install
- [PHASE2.md](PHASE2.md): offline play
- [PHASE3.md](PHASE3.md): isolated instances and trash
- [PHASE4.md](PHASE4.md): Microsoft sign-in and session safety
- [INTRO.md](INTRO.md): logo intro pipeline

## Language and contributions

English is the default for UI, documentation, comments, commits, PRs and release notes.

Every change lands through its own branch and pull request, merges once it is reviewed and the checks pass, and ships as a GitHub pre-release with notes on what changed and what was verified. No stable release ships without the owner's approval.

## Disclaimer

Not an official Minecraft product. Not affiliated with Mojang or Microsoft. Downloading game files does not grant a Minecraft license. Project licensing is not yet decided.
