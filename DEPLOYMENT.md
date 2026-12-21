# Deployment Guide (GitHub Pages)

This site is configured for zero-cost static hosting on GitHub Pages under:

`https://saikumartalari1919.github.io/Free-Website/`

## 1. Publish to GitHub

When you are ready to publish:

1. Create a new public repository named `Free-Website` under `SaikumarTalari1919`.
2. Initialize git locally (if not already initialized), commit, and push to `main`:

```powershell
git init
git add .
git commit -m "Initial FREE website release"
git branch -M main
git remote add origin https://github.com/SaikumarTalari1919/Free-Website.git
git push -u origin main
```

3. In GitHub repository settings: **Settings → Pages → Build and deployment → Source → GitHub Actions**.
4. The workflow in `.github/workflows/deploy.yml` automatically runs `typecheck`, `lint`, `build`, and publishes `./dist`.

## 2. Changing the Base Path / Using a Custom Domain

The base path is controlled from a single value (`VITE_BASE_PATH`):

- Subdirectory repo (`Free-Website`): `VITE_BASE_PATH=/Free-Website/` (default)
- Custom domain (`https://example.com/`):
  1. Add a `CNAME` file in `public/CNAME` containing your domain name.
  2. Update `VITE_BASE_PATH: /` and `VITE_SITE_URL: https://example.com` in `.github/workflows/deploy.yml`.
  3. Update `siteUrl` in `src/config/site.ts` and `index.html`.
  4. Configure DNS A/CNAME records pointing to GitHub Pages.

## 3. Updating for Future FreeTextToSpeech Releases

1. Download cards automatically check `https://api.github.com/repos/SaikumarTalari1919/FreeTextToSpeech/releases/latest` and display the newest stable Windows release.
2. To update the static fallback version/checksums, edit `src/config/site.ts` and `src/data/releases.ts`.
3. To add future products (e.g., when FreePlayer ships), edit `src/data/products.ts`.

## Search visibility

The production build pre-renders each public route with React. It checks the page title, heading, canonical link, social metadata and route coverage before deployment. Add new routes to both the client router and the pages map in scripts/postbuild.mjs. The build generates sitemap.xml and a plain-text sitemap.txt from the same pages. The legacy overview URL is excluded.

Use the URL-prefix property for the exact GitHub Pages project path. The project’s robots.txt is below the host root, so submit the sitemap directly in Search Console. A successful submission and a successful fetch are separate statuses. Check the discovered page count and last read date before reporting success.
