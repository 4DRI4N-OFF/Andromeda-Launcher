const REPO = "4DRI4N-OFF/Andromeda-Launcher";
const RELEASES_URL = `https://github.com/${REPO}/releases`;
const WINDOWS_ASSET = /windows.*x64.*\.(zip|exe)$/i;

const PROFILES = {
  vanilla: {
    name: "Vanilla 1.21.11",
    meta: "Vanilla, 0 mods",
    status: "A clean game directory, ready when you are.",
  },
  fabric: {
    name: "Fabric 1.21.11",
    meta: "Fabric 0.20.1, 50 mods",
    status: "Mods, dependencies and conflicts checked.",
  },
  forge: {
    name: "Forge 1.21.11",
    meta: "Forge 61.2.5, 2 mods",
    status: "Its own loader, libraries and game files.",
  },
  neoforge: {
    name: "NeoForge 1.21.11",
    meta: "NeoForge 21.11.48, Jade",
    status: "Jade loaded and verified in-game.",
  },
};

const THEMES = {
  horizonte: {
    label: "Horizonte",
    src: "./assets/screens/horizonte.png",
    alt: "Andromeda library in the Horizonte theme, with deep violet surfaces, a muted star field and an amber Play button.",
    caption: "Horizonte keeps the lights low: deep violet surfaces, a muted star field and an amber Play button.",
  },
  alba: {
    label: "Alba",
    src: "./assets/screens/alba.png",
    alt: "Andromeda library in the Alba theme, with warm stone surfaces, a serif library heading and a coral Play button.",
    caption: "Alba turns the lights up: warm stone surfaces, oxblood type and a coral Play button.",
  },
  cartografo: {
    label: "Cartógrafo",
    src: "./assets/screens/cartografo.png",
    alt: "Andromeda library in the Cartógrafo theme, with umber surfaces, brass accents and a pale gold Play button.",
    caption: "Cartógrafo is the map-room theme: umber surfaces, brass rules and a pale gold Play button.",
  },
};

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function setMobileMenu(open) {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("mobile-nav");
  if (!toggle || !nav) return;

  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  nav.hidden = !open;
}

function initMobileMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("mobile-nav");
  const header = document.querySelector(".site-header");
  if (!toggle || !nav || !header) return;

  toggle.addEventListener("click", () => {
    setMobileMenu(toggle.getAttribute("aria-expanded") !== "true");
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMobileMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMobileMenu(false);
      toggle.focus();
    }
  });

  document.addEventListener("pointerdown", (event) => {
    if (toggle.getAttribute("aria-expanded") === "true" && !header.contains(event.target)) {
      setMobileMenu(false);
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 980) setMobileMenu(false);
  });
}

function initOrbit() {
  const name = document.getElementById("orbit-profile-name");
  const meta = document.getElementById("orbit-profile-meta");
  const status = document.getElementById("preview-status");
  const nodes = [...document.querySelectorAll("[data-profile]")];
  const play = document.getElementById("preview-play");
  if (!name || !meta || !status || nodes.length === 0) return;

  let selected = "vanilla";
  let previewTimer;

  const selectProfile = (key) => {
    const profile = PROFILES[key];
    if (!profile) return;
    selected = key;
    name.textContent = profile.name;
    meta.textContent = profile.meta;
    status.textContent = profile.status;

    nodes.forEach((node) => {
      const active = node.dataset.profile === key;
      node.classList.toggle("is-active", active);
      node.setAttribute("aria-pressed", String(active));
    });
  };

  nodes.forEach((node) => {
    node.addEventListener("click", () => selectProfile(node.dataset.profile));
  });

  if (play) {
    const label = play.querySelector("span");
    const defaultStatus = PROFILES[selected].status;

    play.addEventListener("click", () => {
      window.clearTimeout(previewTimer);
      play.disabled = true;
      if (label) label.textContent = "Preview only";
      status.textContent = "This page cannot launch Minecraft. Download the launcher to play.";

      previewTimer = window.setTimeout(() => {
        play.disabled = false;
        if (label) label.textContent = "Preview launch";
        status.textContent = PROFILES[selected].status || defaultStatus;
      }, 3200);
    });
  }
}

function initThemes() {
  const buttons = [...document.querySelectorAll("[data-theme]")];
  const image = document.getElementById("theme-image");
  const stageLabel = document.getElementById("theme-stage-label");
  const caption = document.getElementById("theme-caption");
  if (buttons.length === 0 || !image || !stageLabel || !caption) return;

  // Load all three once so switching is immediate after the first click.
  Object.values(THEMES).forEach((theme) => {
    const preload = new Image();
    preload.src = theme.src;
  });

  const selectTheme = (key) => {
    const theme = THEMES[key];
    if (!theme) return;

    buttons.forEach((button) => {
      const active = button.dataset.theme === key;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    stageLabel.textContent = theme.label;
    caption.textContent = theme.caption;
    image.classList.add("is-switching");
    image.src = theme.src;
    image.alt = theme.alt;

    const reveal = () => image.classList.remove("is-switching");
    if (image.complete) {
      window.setTimeout(reveal, reducedMotion.matches ? 0 : 90);
    } else {
      image.addEventListener("load", reveal, { once: true });
    }
  };

  buttons.forEach((button) => {
    button.addEventListener("click", () => selectTheme(button.dataset.theme));
  });
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  const round = bytes >= 10 * 1024 * 1024 ? 1 : 0;
  return `${(bytes / 1024 / 1024).toFixed(round)} MB`;
}

function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
}

async function initRelease() {
  const links = [...document.querySelectorAll("[data-download]")];
  const labels = [...document.querySelectorAll("[data-release-label]")];
  const texts = [...document.querySelectorAll("[data-download-text]")];
  if (links.length === 0) return;

  try {
    const response = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=30`, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);

    const releases = await response.json();
    const release = releases.find((item) => item.assets?.some((asset) => WINDOWS_ASSET.test(asset.name)));
    if (!release) throw new Error("No Windows build found");

    const asset = release.assets.find((item) => WINDOWS_ASSET.test(item.name));
    const size = formatBytes(asset.size);
    const date = formatDate(release.published_at);
    const detail = [release.tag_name, size, date].filter(Boolean).join(", ");

    links.forEach((link) => {
      link.href = asset.browser_download_url;
      link.setAttribute("download", asset.name);
    });
    texts.forEach((text) => {
      text.textContent = "Download pre-alpha";
    });
    labels.forEach((label) => {
      label.textContent = `Latest build: ${detail}`;
    });
  } catch {
    links.forEach((link) => {
      link.href = RELEASES_URL;
    });
    labels.forEach((label) => {
      label.textContent = "Pre-alpha builds live on GitHub Releases";
    });
  }
}

function initFooterYear() {
  const year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
}

initMobileMenu();
initOrbit();
initThemes();
initRelease();
initFooterYear();
