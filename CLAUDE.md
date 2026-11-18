# CLAUDE.md — BorderLine / LandMark

React 18 + TypeScript (Vite). Two builds: BorderLine (`npm run build`) and the LandMark map games (`npm run build:landmark`). Deploys on Vercel from `main`. Map docs: `docs/adding-maps.md`, `docs/landmark-maps-runbook.md`.

## Map rules
- **Always fetch current boundary data** for a new country, region or city. Check the source date; never reuse an older GeoJSON in the repo without asking.
- Build polygons by assembling OSM ways into closed rings; concatenating ways leaves triangle artifacts.
- After any map change, screenshot each affected game in a browser: no polygon artifacts, no overlapping labels, every pin inside the map bounds.
- **Edit `scripts/geo-data/manifest.json` surgically**: add only the new entries, no reformatting. `git diff` must show nothing else.
- Visual experiments (e.g. leader lines, reverted 2026-10-24): one at a time, easy to revert, ask before committing.

## Before declaring done
- `npm run build` and `npm run build:landmark` pass.
- `docs/` is gitignored: a commit of a file there silently commits nothing. Check `git check-ignore -v <path>` for new files.
- After pushing, `git status -sb` shows no `[ahead N]`; production only gets what is pushed.
