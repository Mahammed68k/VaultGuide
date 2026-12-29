# VaultGuide

**Self-Hosted Private Cloud & SFTP Stack** — an interactive configuration workbench, architecture visualizer, and step-by-step deployment guide for hosting your own private cloud and SFTP server over **Tailscale**.

Live URL: [https://vaultguide.ai.studio/](https://vaultguide.ai.studio/)

## Features

- **5-Step SFTP Guide (Tailscale + FileZilla Server):** Lightweight setup for direct access to Windows `C:\` / `D:\` drives, firewall rules, 24/7 AC power plan, and mobile client access.
- **5-Step Nextcloud AIO Guide (Docker Desktop WSL2 + Tailscale Serve):** Automatic storage directory creation (`D:\PersonalCloud` mapped via WSL2 mount path), passphrase setup, private HTTPS domain via Tailscale Serve, mobile backup setup, and container lifecycle scripts.
- **PowerShell Lifecycle Controls:** One-click copy scripts for **Shutdown**, **Retrieve**, **Restart**, **Status**, and **Permanent Delete** (including Docker Desktop/service checks so scripts handle stopped engines cleanly).
- **Architecture & Backup Views:** Interactive topology inspection and backup scenario guidance.
- **Rich Social Previews:** Configured with OpenGraph and Twitter Card metadata plus a `1200×630` preview banner (`public/og-preview.jpg`).
- **Deploy-Safe Caching (`server.js`):** Serves `index.html` with `Cache-Control: no-cache` and hashed Vite `/assets/*` bundles with `public, max-age=31536000, immutable` so users immediately load new releases without clearing browser cache.

## Tech Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- Express (static production server with SPA fallback and `Cache-Control` rules)
- Lucide Icons + Motion

## Local Development

```bash
npm install
npm run dev
```

The dev server starts on `http://localhost:3000`.

## Production Build & Start

```bash
npm run build
npm start
```

Runs `server.js` serving the built files from `dist/` on `PORT` (defaults to `3000`).

## Disclaimer

VaultGuide is an independent educational guide and is **not** affiliated with, endorsed by, or an official product of Tailscale, Nextcloud, FileZilla, Docker, or Microsoft.
