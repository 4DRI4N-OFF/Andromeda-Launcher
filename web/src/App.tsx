import { useEffect, useState, type CSSProperties } from 'react'

import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowUpRight02Icon,
  Copy01Icon,
  Download04Icon,
  GithubIcon,
  InformationCircleIcon,
  Menu01Icon,
  Cancel01Icon,
  PlayIcon,
  SourceCodeIcon,
  SparklesIcon,
} from '@hugeicons/core-free-icons'

import { GlassButton, GlassButtonGroup, GlassButtonGroupItem, GlassCard, GlassTabs } from '@/components/liquid-glass'
import { GlassPopover, GlassPopoverClose, GlassPopoverContent, GlassPopoverDescription, GlassPopoverTitle, GlassPopoverTrigger } from '@/components/liquid-glass/glass-popover'
import { GlassToaster, toast } from '@/components/liquid-glass/glass-toast'

import alba from '@/assets/screens/alba.png'
import cartografo from '@/assets/screens/cartografo.png'
import horizonte from '@/assets/screens/horizonte.png'
import settings from '@/assets/screens/settings.png'
import { OrbitMark, Planet, Scene } from './scene'

const GITHUB_URL = 'https://github.com/4DRI4N-OFF/Andromeda-Launcher'
const RELEASES_URL = `${GITHUB_URL}/releases`

type ThemeId = 'horizonte' | 'alba' | 'cartografo'

type Theme = {
  id: ThemeId
  label: string
  name: string
  image: string
  copy: string
  surface: string
  swatches: string[]
  aura: string
  code: string
}

const THEMES: Theme[] = [
  {
    id: 'horizonte',
    label: 'Horizonte',
    name: 'Horizonte',
    image: horizonte,
    copy: 'Low violet surfaces, a muted star field and one amber signal.',
    surface: 'Violet night / amber signal',
    swatches: ['#1a1227', '#71509e', '#f2b66b'],
    aura:
      'radial-gradient(65% 90% at 20% 8%, rgba(113, 76, 160, 0.55), transparent 66%), radial-gradient(48% 62% at 94% 72%, rgba(242, 182, 107, 0.25), transparent 72%), radial-gradient(40% 60% at 48% 110%, rgba(40, 105, 120, 0.24), transparent 72%)',
    code: 'HOR / 01',
  },
  {
    id: 'alba',
    label: 'Alba',
    name: 'Alba',
    image: alba,
    copy: 'A pale morning: warmer glass, quieter borders and less night in the room.',
    surface: 'Warm linen / quiet borders',
    swatches: ['#e7d8c7', '#e59f79', '#52666a'],
    aura:
      'radial-gradient(64% 92% at 15% 0%, rgba(229, 159, 121, 0.48), transparent 65%), radial-gradient(46% 60% at 92% 78%, rgba(166, 181, 188, 0.32), transparent 72%), radial-gradient(42% 58% at 52% 110%, rgba(104, 132, 148, 0.18), transparent 72%)',
    code: 'ALB / 02',
  },
  {
    id: 'cartografo',
    label: 'Cartógrafo',
    name: 'Cartógrafo',
    image: cartografo,
    copy: 'Warm paper, darker ink and an atlas for anyone who renames every save.',
    surface: 'Paper / ink / old maps',
    swatches: ['#e3d0aa', '#a17641', '#42685c'],
    aura:
      'radial-gradient(64% 92% at 10% 4%, rgba(161, 118, 65, 0.52), transparent 68%), radial-gradient(48% 62% at 92% 72%, rgba(66, 104, 92, 0.36), transparent 74%), radial-gradient(48% 60% at 54% 112%, rgba(133, 78, 50, 0.18), transparent 72%)',
    code: 'CAR / 03',
  },
]

type BuildInfo = {
  tag: string
  size: string
  date: string
  downloadUrl: string
  releaseUrl: string
}

const FALLBACK_BUILD: BuildInfo = {
  tag: 'v0.1.0-pre.4',
  size: '11.9 MB',
  date: 'Nov 21, 2026',
  downloadUrl: `${RELEASES_URL}/download/v0.1.0-pre.4/Andromeda-Launcher-Windows-x64.zip`,
  releaseUrl: `${RELEASES_URL}/latest`,
}

type ReleaseAsset = {
  name: string
  browser_download_url: string
  size: number
}

type Release = {
  tag_name: string
  published_at: string
  html_url: string
  draft: boolean
  assets: ReleaseAsset[]
}

const formatBytes = (bytes: number) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return FALLBACK_BUILD.size
  const megaBytes = bytes / (1024 * 1024)
  return `${megaBytes.toFixed(megaBytes >= 10 ? 1 : 2)} MB`
}

const formatDate = (value: string) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return FALLBACK_BUILD.date
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date)
}

function useLatestBuild() {
  const [build, setBuild] = useState<BuildInfo>(FALLBACK_BUILD)

  useEffect(() => {
    const controller = new AbortController()

    const load = async () => {
      try {
        const response = await fetch(`${GITHUB_URL.replace('github.com', 'api.github.com/repos')}/releases?per_page=20`, {
          signal: controller.signal,
          headers: { Accept: 'application/vnd.github+json' },
          cache: 'no-store',
        })
        if (!response.ok) return

        const releases = (await response.json()) as Release[]
        if (!Array.isArray(releases)) return

        const release = releases.find(
          (item) =>
            !item.draft &&
            Array.isArray(item.assets) &&
            item.assets.some((asset) => /windows/i.test(asset.name) && /(x64|amd64)/i.test(asset.name) && /\.zip$/i.test(asset.name)),
        )
        if (!release) return

        const asset = release.assets.find(
          (item) => /windows/i.test(item.name) && /(x64|amd64)/i.test(item.name) && /\.zip$/i.test(item.name),
        )
        if (!asset) return

        setBuild({
          tag: release.tag_name,
          size: formatBytes(asset.size),
          date: formatDate(release.published_at),
          downloadUrl: asset.browser_download_url,
          releaseUrl: release.html_url,
        })
      } catch {
        // The fallback is a working route to the release page; a failed lookup is not page-breaking.
      }
    }

    void load()
    return () => controller.abort()
  }, [])

  return build
}

function Header({ build, onCopy }: { build: BuildInfo; onCopy: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <header className="site-header">
      <div className="header-shell">
        <a className="brand" href="#top" aria-label="Andromeda, back to top">
          <OrbitMark className="brand__mark" />
          <span className="brand__name">ANDROMEDA</span>
          <span className="brand__sub">LAUNCHER</span>
        </a>

        <nav className="primary-nav" aria-label="Primary">
          <GlassButtonGroup aria-label="Page sections" className="nav-glass bg-[#0b1117] text-[#f3ecdf]">
            <GlassButtonGroupItem asChild>
              <a className="nav-glass__link" href="#launcher">
                The launcher
              </a>
            </GlassButtonGroupItem>
            <GlassButtonGroupItem asChild>
              <a className="nav-glass__link" href="#themes">
                Themes
              </a>
            </GlassButtonGroupItem>
            <GlassButtonGroupItem asChild>
              <a className="nav-glass__link" href="#safety">
                Under the hood
              </a>
            </GlassButtonGroupItem>
            <GlassButtonGroupItem asChild>
              <a className="nav-glass__link" href="#download">
                Download
              </a>
            </GlassButtonGroupItem>
          </GlassButtonGroup>
        </nav>

        <div className="header-actions">
          <div className="header-github">
            <GlassButton asChild size="md" icon={<HugeiconsIcon icon={GithubIcon} />} iconPosition="start">
              <a href={GITHUB_URL} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </GlassButton>
          </div>

          <GlassButton
            asChild
            size="md"
            material="tinted"
            icon={<HugeiconsIcon icon={Download04Icon} />}
            iconPosition="start"
            className="bg-[#f2b66b] text-[#1d140a] hover:bg-[#ffd198]"
          >
            <a href={build.downloadUrl}>
              <span className="hidden sm:inline">Download pre-alpha</span>
              <span className="sm:hidden">Download</span>
            </a>
          </GlassButton>

          <div className="header-menu">
            <GlassButton
              size="md"
              className="w-10 !px-0"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              icon={<HugeiconsIcon icon={menuOpen ? Cancel01Icon : Menu01Icon} />}
              onClick={() => setMenuOpen((open) => !open)}
            />
          </div>
        </div>
      </div>

      <nav className="mobile-menu" id="mobile-nav" aria-label="Mobile" hidden={!menuOpen}>
        <a href="#launcher" onClick={() => setMenuOpen(false)}>
          The launcher
        </a>
        <a href="#themes" onClick={() => setMenuOpen(false)}>
          Themes
        </a>
        <a href="#safety" onClick={() => setMenuOpen(false)}>
          Under the hood
        </a>
        <a href="#download" onClick={() => setMenuOpen(false)}>
          Download
        </a>
        <a href={GITHUB_URL} target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)}>
          GitHub <span aria-hidden="true">↗</span>
        </a>
        <button
          type="button"
          className="mobile-menu__copy"
          onClick={() => {
            onCopy()
            setMenuOpen(false)
          }}
        >
          <HugeiconsIcon icon={Copy01Icon} /> Copy download link
        </button>
      </nav>
    </header>
  )
}

function Hero({ build }: { build: BuildInfo }) {
  const scrollToThemes = () => document.getElementById('themes')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const preview = () => {
    toast('This is the tour, not the launcher', {
      description: 'The real thing opens from the Windows build. The interface below is a live preview of the shipped library.',
    })
  }

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <Planet />

      <div className="hero-grid">
        <div className="hero-copy">
          <div className="hero-kicker">
            <span className="hero-alpha">Alpha</span>
            <span>Native Minecraft Java</span>
            <span className="hero-kicker__line" aria-hidden="true" />
            <span>Windows x64</span>
          </div>

          <h1 className="hero-title" id="hero-title">
            <span>Every world,</span>
            <em>
              kept in orbit<span>.</span>
            </em>
          </h1>

          <p className="hero-lede">
            A Minecraft launcher that gives every profile its own room, its own loader and its own mods. Built in Rust, drawn
            with Slint, and designed to stay out of the way of the game.
          </p>

          <div className="hero-actions">
            <GlassButton
              asChild
              size="lg"
              material="tinted"
              icon={<HugeiconsIcon icon={Download04Icon} />}
              iconPosition="start"
              className="bg-[#f2b66b] text-[#1d140a] hover:bg-[#ffd198]"
            >
              <a href={build.downloadUrl}>Download pre-alpha</a>
            </GlassButton>

            <GlassButton asChild size="lg" icon={<HugeiconsIcon icon={ArrowUpRight02Icon} />}>
              <a href={GITHUB_URL} target="_blank" rel="noreferrer">
                Read the source
              </a>
            </GlassButton>
          </div>

          <p className="release-line">
            <span className="release-line__pulse" aria-hidden="true" />
            <span>
              {build.tag} for Windows
            </span>
            <span className="release-line__divider" aria-hidden="true">
              /
            </span>
            <span>{build.size}</span>
            <span className="release-line__date">{build.date}</span>
          </p>
        </div>

        <div className="hero-art">
          <p className="hero-art__stamp">
            ORBIT 01 <span>/</span> LIBRARY
          </p>

          <div className="launcher-frame">
            <div className="launcher-frame__bar">
              <span className="window-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span>ANDROMEDA / LIBRARY</span>
              <span className="launcher-frame__bar-end">HORIZONTE</span>
            </div>
            <div className="launcher-frame__image">
              <img
                src={horizonte}
                alt="The Andromeda library in the Horizonte theme, showing a default profile and the Play button."
                width="1920"
                height="1080"
              />
            </div>
            <div className="launcher-frame__foot">
              <span>04 PROFILES</span>
              <span>ONE LOADER EACH</span>
              <span>PRE-ALPHA</span>
            </div>
          </div>

          <GlassCard live className="orbit-card">
            <div className="orbit-card__head">
              <span>ACTIVE ORBIT</span>
              <span className="orbit-card__signal" aria-hidden="true" />
            </div>
            <p className="orbit-card__name">Fabric 1.21.11</p>
            <p className="orbit-card__meta">50 mods · 4 GB · Java 21</p>
            <div className="orbit-card__track" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <p className="orbit-card__foot">Profile 03 / 04</p>
          </GlassCard>

          <div className="hero-dock">
            <GlassButtonGroup aria-label="Launcher preview" className="bg-[#0b1117] text-[#f3ecdf]">
              <GlassButtonGroupItem reveal="Preview" onClick={preview}>
                <HugeiconsIcon icon={PlayIcon} />
              </GlassButtonGroupItem>
              <GlassButtonGroupItem reveal="Themes" onClick={scrollToThemes}>
                <HugeiconsIcon icon={SparklesIcon} />
              </GlassButtonGroupItem>
              <GlassButtonGroupItem reveal="Source" onClick={() => window.open(GITHUB_URL, '_blank', 'noopener,noreferrer')}>
                <HugeiconsIcon icon={SourceCodeIcon} />
              </GlassButtonGroupItem>
            </GlassButtonGroup>
          </div>
        </div>
      </div>

      <div className="hero-foot">
        <span>Scroll to inspect</span>
        <span>01 / 04</span>
        <span>Rust + Slint</span>
      </div>
    </section>
  )
}

function Instrument() {
  const rows = [
    {
      number: '01',
      title: 'A room of its own.',
      copy: 'Each profile gets a separate game directory, a separate loader and a separate mod list. Nothing leaks between worlds, and a new experiment never puts the old one at risk.',
      tag: 'ISOLATION',
    },
    {
      number: '02',
      title: 'Undo the whole afternoon.',
      copy: 'Moving a profile to the trash does not erase it. The folder moves aside, survives a restart, and can be restored when you realise the world you wanted was in there.',
      tag: 'RECOVERY',
    },
    {
      number: '03',
      title: 'Receipts for every mod.',
      copy: 'Modrinth downloads are verified, required dependencies arrive with them, and conflicts are checked before anything is turned on. The list says what is installed and why.',
      tag: 'PROVENANCE',
    },
  ]

  return (
    <section className="section instrument" id="launcher">
      <div className="section-inner">
        <div className="section-head">
          <div>
            <h2 className="section-title">
              A launcher with
              <br />
              <em>fewer loose ends.</em>
            </h2>
          </div>
          <p className="section-lede">
            Andromeda treats a Minecraft installation as something worth keeping: a folder, a loader, a list of mods and a
            way back. That is most of the design.
          </p>
        </div>

        <div className="ledger">
          {rows.map((row) => (
            <article className="ledger-row" key={row.number}>
              <span className="ledger-row__number">{row.number}</span>
              <div>
                <h3>{row.title}</h3>
                <p>{row.copy}</p>
              </div>
              <span className="ledger-row__tag">{row.tag}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Themes({ narrow }: { narrow: boolean }) {
  const [theme, setTheme] = useState<ThemeId>('horizonte')
  const active = THEMES.find((item) => item.id === theme) ?? THEMES[0]

  return (
    <section className="section themes" id="themes">
      <div className="section-inner">
        <div className="section-head">
          <div>
            <h2 className="section-title">
              Change the
              <br />
              <em>weather.</em>
            </h2>
          </div>
          <p className="section-lede">
            Three complete palettes, not three recolours. Light, borders and the mood of the room change with the theme;
            reduce motion turns the switch into a quiet cut.
          </p>
        </div>

        <div className="theme-stage" style={{ '--theme-aura': active.aura } as CSSProperties}>
          <div className="theme-aura" aria-hidden="true" />
          <p className="theme-stage__index" aria-hidden="true">
            {active.code}
          </p>

          <div className="theme-window">
            <div className="theme-window__bar">
              <span className="window-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span>ANDROMEDA / {active.name.toUpperCase()}</span>
              <span className="theme-window__live">LIVE PREVIEW</span>
            </div>

            <div className="theme-stack">
              {THEMES.map((item) => (
                <img
                  key={item.id}
                  src={item.image}
                  alt={`The Andromeda library with the ${item.name} theme.`}
                  aria-hidden={item.id !== active.id}
                  className={item.id === active.id ? 'is-active' : ''}
                  loading={item.id === 'horizonte' ? 'eager' : 'lazy'}
                  decoding="async"
                  width="1920"
                  height="1080"
                />
              ))}
            </div>

            <GlassCard live className="theme-palette">
              <div className="theme-palette__head">
                <span>Palette {active.code}</span>
                <span className="theme-palette__signal" aria-hidden="true" />
              </div>
              <p className="theme-palette__name">{active.name}</p>
              <div className="theme-palette__swatches" aria-hidden="true">
                {active.swatches.map((swatch) => (
                  <span key={swatch} style={{ backgroundColor: swatch }} />
                ))}
              </div>
              <p className="theme-palette__surface">{active.surface}</p>
            </GlassCard>

            <div className="theme-window__foot">
              <span>1920 × 1080</span>
              <span>{active.code}</span>
              <span>COMPLETE PALETTE</span>
            </div>
          </div>

          <div className="theme-controls">
            <GlassTabs
              aria-label="Choose a launcher theme"
              size={narrow ? 'md' : 'lg'}
              value={theme}
              onValueChange={(value) => setTheme(value as ThemeId)}
              options={THEMES.map((item) => ({ value: item.id, label: item.label }))}
              highlightClassName="bg-[#35545c] dark:bg-[#35545c]"
            />
            <p className="theme-caption" aria-live="polite">
              <strong>{active.name}</strong> {active.copy}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

function UnderTheHood({ build }: { build: BuildInfo }) {
  return (
    <section className="section hood" id="safety">
      <div className="section-inner">
        <div className="hood-grid">
          <div className="hood-media">
            <div className="settings-frame">
              <div className="settings-frame__bar">
                <span className="window-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span>PROFILES / SETTINGS</span>
                <span>DEVELOPMENT BUILD</span>
              </div>
              <img
                src={settings}
                alt="Andromeda settings showing profile isolation, one loader per profile and installed mods."
                width="1280"
                height="800"
                loading="lazy"
                decoding="async"
              />
            </div>

            <GlassCard className="hood-build">
              <p>
                Build <span>{build.tag}</span> · Windows x64
              </p>
              <GlassPopover>
                <GlassPopoverTrigger>
                  <HugeiconsIcon icon={InformationCircleIcon} />
                  Build details
                </GlassPopoverTrigger>
                <GlassPopoverContent over="edge" side="bottom" className="w-80">
                  <GlassPopoverTitle>{build.tag} / Windows x64</GlassPopoverTitle>
                  <GlassPopoverDescription>
                    Published {build.date} · {build.size}. This is a pre-alpha, not a stable release.
                  </GlassPopoverDescription>
                  <dl className="details-list">
                    <div>
                      <dt>Runtime</dt>
                      <dd>Rust + Slint</dd>
                    </div>
                    <div>
                      <dt>License</dt>
                      <dd>GPL-3.0-only</dd>
                    </div>
                    <div>
                      <dt>Downloads</dt>
                      <dd>
                        <a href={build.downloadUrl}>Direct from GitHub</a>
                      </dd>
                    </div>
                  </dl>
                  <GlassPopoverClose variant="solid" className="w-full">
                    Close
                  </GlassPopoverClose>
                </GlassPopoverContent>
              </GlassPopover>
            </GlassCard>

            <p className="settings-caption">Settings / one loader per profile. The glass is the page, not the app.</p>
          </div>

          <div className="hood-copy">
            <h2 className="section-title">
              Rust underneath.
              <br />
              <em>No browser in between.</em>
            </h2>
            <p className="section-lede">
              Andromeda is a native Windows application, not a page in a frame. It launches Java directly, keeps the interface
              lean, and leaves your game directory where you can find it.
            </p>

            <dl className="spec-table">
              <div>
                <dt>Runtime</dt>
                <dd>Rust + Slint</dd>
              </div>
              <div>
                <dt>Platform</dt>
                <dd>Windows 10 / 11 · x64</dd>
              </div>
              <div>
                <dt>License</dt>
                <dd>GPL-3.0-only</dd>
              </div>
              <div>
                <dt>Loaders</dt>
                <dd>Nine implemented · four tested in 1.21.11</dd>
              </div>
            </dl>

            <div className="hood-note">
              <span aria-hidden="true">✦</span>
              <p>No installer, no account, no telemetry. The source is public because the claims should be checkable.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Download({ build, onCopy }: { build: BuildInfo; onCopy: () => void }) {
  return (
    <section className="download" id="download" aria-labelledby="download-title">
      <div className="download-sun" aria-hidden="true" />
      <div className="download-inner">
        <div className="download-copy">
          <h2 className="download-title" id="download-title">
            Take your world
            <br />
            <em>with you.</em>
          </h2>
          <p className="download-lede">
            The current build is a pre-alpha for Windows x64. Back up your worlds, expect rough edges, and tell us what breaks.
          </p>

          <div className="download-actions">
            <GlassButton
              asChild
              size="lg"
              material="tinted"
              icon={<HugeiconsIcon icon={Download04Icon} />}
              iconPosition="start"
              className="bg-[#f2b66b] text-[#1d140a] hover:bg-[#ffd198]"
            >
              <a href={build.downloadUrl}>Download {build.tag}</a>
            </GlassButton>

            <GlassButton
              size="lg"
              icon={<HugeiconsIcon icon={Copy01Icon} />}
              iconPosition="start"
              onClick={onCopy}
            >
              Copy download link
            </GlassButton>
          </div>

          <p className="download-note">Windows 10 / 11 · x64 · GPL-3.0-only</p>
        </div>

        <GlassCard className="release-card">
          <div className="release-card__head">
            <span className="release-card__status">
              <span className="release-card__signal" aria-hidden="true" />
              Windows x64
            </span>
            <span>Pre-alpha</span>
          </div>
          <p className="release-card__tag">{build.tag}</p>
          <p className="release-card__line">The build in orbit right now.</p>

          <dl className="release-card__rows">
            <div>
              <dt>Published</dt>
              <dd>{build.date}</dd>
            </div>
            <div>
              <dt>Download</dt>
              <dd>{build.size}</dd>
            </div>
            <div>
              <dt>Runtime</dt>
              <dd>Rust + Slint</dd>
            </div>
            <div>
              <dt>License</dt>
              <dd>GPL-3.0-only</dd>
            </div>
          </dl>

          <div className="release-card__foot">
            <span>No installer</span>
            <a href={RELEASES_URL} target="_blank" rel="noreferrer">
              All releases <HugeiconsIcon icon={ArrowUpRight02Icon} />
            </a>
          </div>
        </GlassCard>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="section-inner">
        <div className="footer-grid">
          <div className="footer-brand">
            <a className="brand" href="#top" aria-label="Andromeda, back to top">
              <OrbitMark className="brand__mark" />
              <span className="brand__name">ANDROMEDA</span>
            </a>
            <p>A quieter way to keep Minecraft. Built by people who rename every save.</p>
          </div>

          <nav className="footer-nav" aria-label="Product">
            <p>Product</p>
            <a href="#launcher">The launcher</a>
            <a href="#themes">Themes</a>
            <a href="#safety">Under the hood</a>
            <a href="#download">Download</a>
          </nav>

          <nav className="footer-nav" aria-label="Source">
            <p>Source</p>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href={`${GITHUB_URL}/releases`} target="_blank" rel="noreferrer">
              Releases
            </a>
            <a href={`${GITHUB_URL}/issues`} target="_blank" rel="noreferrer">
              Issues
            </a>
            <a href={`${GITHUB_URL}/blob/main/LICENSE`} target="_blank" rel="noreferrer">
              License
            </a>
          </nav>

          <div className="footer-nav">
            <p>Elsewhere</p>
            <a href="#top">Back to orbit ↑</a>
            <span>Windows 10 / 11 · x64</span>
            <span>English</span>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 Andromeda contributors. GPL-3.0-only.</p>
          <p>Not affiliated with Mojang or Microsoft. Minecraft is a trademark of Mojang Synergies AB.</p>
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  const build = useLatestBuild()
  const [narrow, setNarrow] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(max-width: 680px)')
    const sync = () => setNarrow(query.matches)
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])

  const copyDownload = async () => {
    try {
      await navigator.clipboard.writeText(build.downloadUrl)
      toast.success('Download link copied', {
        description: `Paste it anywhere to fetch ${build.tag} for Windows x64.`,
      })
    } catch {
      toast.error('Could not copy the link', {
        description: 'Open the release page instead and pick the Windows x64 zip.',
      })
    }
  }

  return (
    <div className="page">
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <Scene />
      <Header build={build} onCopy={copyDownload} />

      <main id="main">
        <Hero build={build} />
        <Instrument />
        <Themes narrow={narrow} />
        <UnderTheHood build={build} />
        <Download build={build} onCopy={copyDownload} />
      </main>

      <Footer />
      <GlassToaster gather={false} offset={20} side="bottom" />
    </div>
  )
}
