# Andromeda website

The marketing site for the Andromeda Minecraft launcher. React 19, TypeScript, Vite and Tailwind CSS, with the Liquid Glass UI components installed in `src/components/liquid-glass/`.

## Development

```bash
npm ci
npm run dev
```

The dev server serves the project at `/Andromeda-Launcher/`:

```text
http://localhost:5173/Andromeda-Launcher/
```

## Checks

```bash
npm run lint
npm run build
npm run preview
```

The production build goes to `dist/`. Vite is configured with the repository base path so assets resolve at `https://4dri4n-off.github.io/Andromeda-Launcher/`.

## Deployment

`.github/workflows/pages.yml` builds this directory on every push to `main` that touches `web/` and publishes `web/dist` to GitHub Pages. No build output is committed.
