<p align="center">
  <img src="docs/assets/banner.png" alt="Andromeda" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Rust-stable-000000?logo=rust&logoColor=white" alt="Rust stable">
  <img src="https://img.shields.io/badge/UI-Slint-6f5bd0" alt="Slint UI">
  <img src="https://img.shields.io/badge/platform-Windows%20x64-2d2d55" alt="Windows x64">
  <img src="https://img.shields.io/badge/status-pre--alpha-c77e3f" alt="Pre-alpha">
  <img src="https://img.shields.io/badge/license-GPL--3.0--only-blue" alt="GPL-3.0-only">
</p>

# Andromeda

A Minecraft Java launcher for **Windows x64**, written in Rust with a native Slint interface.

Andromeda is an [Andromeda Labs](https://github.com/4DRI4N-OFF) project in **pre-alpha / early development**. There is no stable release yet: features are incomplete and may change between builds.

## Preview

<p align="center">
  <img src="docs/assets/ui-preview-settings.png" alt="Andromeda Settings screen, Horizonte theme" width="820">
</p>

*Development build, Horizonte theme: profile creation with the one-loader-per-profile picker and the mods panel.*

## Status

**Working on `main`**

- Library home with an instance grid and a filter.
- Full Minecraft version catalog (releases, snapshots, old alpha/beta) with offline cache. Each instance uses one loader, and only builds compatible with the chosen game version can be selected.
- Install or repair game files from the UI with live progress, then play offline with a local profile, from the UI or the CLI.
- Isolated instances: create, deep-duplicate, and a recoverable trash that survives restarts.
- Theme engine with three themes (Horizonte, Alba and Cartógrafo), animated switching and a Reduce animations setting.
- Native splash and animated logo intro. Click skips it; Reduce animations skips it entirely.
- Windows CI on every push and PR: `fmt`, `clippy -D warnings`, the test suite, a release build and a smoke run.

**Implemented, not fully verified**

- **Microsoft sign-in with Device Code** is the main sign-in button. The embedded-window flow remains as a fallback. Sign-in with a live Microsoft account, session restore after a restart, an authenticated 1.21.11 launch and the account's skin were verified on December 8, 2026.
- **Loaders:** Fabric, Quilt, Forge and NeoForge for Minecraft 1.21.11 were checked in-game on test instances. LegacyFabric, Babric, Ornithe and LiteLoader for older versions are implemented with tests but have no in-game validation yet. Details in [PHASE5.md](PHASE5.md), which is still a draft.
- **Modrinth mod manager** per profile: search, verified downloads, required dependencies installed automatically, conflict checks, and enable/disable. A full game launch with mods from this build is not verified yet.

**Not available yet**

- Platforms other than Windows x64.
- CurseForge, `.mrpack` modpack import, profile import/export, skins and resource packs.
- Auto-update.
- Translations. Some UI strings go through `@tr()`; the rest are still hardcoded English.

## Building from source

Requires Windows x64 and a stable Rust toolchain.

```powershell
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
cargo build --workspace
```

UI: `target/debug/andromeda.exe`. Downloader: `target/debug/andromeda-download.exe list` or `install 1.21.11`.

Debug builds keep runtime data in the source workspace's `data` folder (including protected auth session data under `data/auth`); release builds use the per-user platform folder (`%APPDATA%\Andromeda` on Windows). Set `ANDROMEDA_DATA_DIR` to override that location in any build. Do not commit downloaded game assets, Java binaries, settings, logs or auth/session data.

## Under the hood

- **Microsoft sign-in security.** Device Code is the primary flow; the fallback uses authorization code + S256 PKCE against Microsoft's hosted page in an isolated WebView2 window. No client secret, no injected JavaScript, no credential capture. Only the refresh token is persisted, protected with Windows current-user DPAPI plus app-specific entropy. Access tokens stay in memory, secret-bearing types have no `Debug`/`Serialize`, and logs are scanned for token-shaped values. Details and limits in [PHASE4.md](PHASE4.md).
- **The intro is data, not a video player.** 181 lossless QOI frames decoded straight into Slint's RGBA buffer, timed by elapsed time so a busy machine does not stretch it. Details in [INTRO.md](INTRO.md).
- **Instance isolation.** Each instance keeps its own game directory; duplicating is a deep copy, and trashing moves instead of deleting, so a mistake is recoverable. See [PHASE3.md](docs/archive/PHASE3.md).
- **Compatibility checks.** Every instance creation re-checks the chosen Minecraft version and loader build against the live catalogs before anything is written. A pick that is no longer valid asks for a new one instead of being silently substituted.
- **Translation groundwork.** Part of the UI uses Slint's `@tr()`, so catalogs can be added later without touching layout. Converting the remaining strings is still pending.
- **Visual proofs in CI.** A manual workflow renders screens offscreen on a Windows runner and uploads the captures as artifacts, so layout changes can be reviewed without a local run.

## Documentation

- [docs/archive/PHASE1.md](docs/archive/PHASE1.md): vanilla download and install (historical)
- [docs/archive/PHASE2.md](docs/archive/PHASE2.md): offline play (historical)
- [docs/archive/PHASE3.md](docs/archive/PHASE3.md): isolated instances and trash (historical)
- [PHASE4.md](PHASE4.md): Microsoft sign-in and session safety
- [PHASE5.md](PHASE5.md): four-loader checkpoint (draft)
- [INTRO.md](INTRO.md): logo intro pipeline

Pre-release builds are published under [Releases](https://github.com/4DRI4N-OFF/Andromeda-Launcher/releases).

## Language and contributions

English is the default for UI, documentation, comments, commits, PRs and release notes.

Every change lands through its own branch and pull request, merges once it is reviewed and the checks pass, and ships as a GitHub pre-release with notes on what changed and what was verified. No stable release ships without the owner's approval.

## Disclaimer

Not an official Minecraft product. Not affiliated with Mojang or Microsoft. Downloading game files does not grant a Minecraft license.

## License

Andromeda Launcher is licensed under the GNU General Public License v3.0 only (GPL-3.0-only). See [LICENSE](LICENSE). The user interface is built with Slint, used under its GPL-3.0-only option. Bundled fonts are under the SIL Open Font License and Tabler icons under the MIT License; their notices are in `app/ui/fonts` and `app/ui/tabler`.
