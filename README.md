<div align="center">

<h1>CineDex</h1>

<br/>

<p>
  <b>Letterboxd diary · TMDB imagery · A year in cinema.</b><br/>
  A personal, cinematic Letterboxd Wrapped rendered from your own CSV export.
</p>

<p>
  <a href="https://nextjs.org/"><img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white"/></a>
  <a href="https://react.dev/"><img alt="React" src="https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white"/></a>
  <a href="https://www.typescriptlang.org/"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white"/></a>
  <a href="https://tailwindcss.com/"><img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white"/></a>
  <a href="https://www.framer.com/motion/"><img alt="Framer Motion" src="https://img.shields.io/badge/Framer_Motion-12-0055FF?style=for-the-badge&logo=framer&logoColor=white"/></a>
</p>

<p>
  <img alt="License" src="https://img.shields.io/badge/License-MIT-f5f5f7?style=flat-square"/>
  <img alt="Platform" src="https://img.shields.io/badge/platform-web-0a0a0b?style=flat-square"/>
  <img alt="Render" src="https://img.shields.io/badge/render-static-22c55e?style=flat-square"/>
  <img alt="Data" src="https://img.shields.io/badge/data-your_own-111113?style=flat-square"/>
  <img alt="Status" src="https://img.shields.io/badge/status-alpha-f59e0b?style=flat-square"/>
  <img alt="PRs" src="https://img.shields.io/badge/PRs-welcome-3b82f6?style=flat-square"/>
</p>

<p>
  <a href="#overview">Overview</a> ·
  <a href="#quick-start">Quick Start</a> ·
  <a href="#features">Features</a> ·
  <a href="#how-it-works">How It Works</a> ·
  <a href="#data-sources">Data Sources</a> ·
  <a href="#roadmap">Roadmap</a> ·
  <a href="#license">License</a>
</p>

</div>

---

## Overview

**CineDex** is a personal, image-heavy retrospective of a Letterboxd diary. Drop in your
CSV export, hand it a TMDB token, and it assembles a single scrolling site: a hero that
cycles through your favourite films, per-year chapters with monthly standouts, ranked
top-30 sections fed by your own Letterboxd lists, and stats pulled from every diary entry
you've ever logged.

No cloud. No account. The build script reads the CSVs, enriches each film via TMDB
(cached locally), and outputs a single `site.json` — the running site is a static render
of that snapshot.

<div align="center">

<table>
<tr>
<td align="center" width="33%">
<h3>Parse</h3>
<sub>Letterboxd CSV export — diary, reviews, ratings, lists.</sub>
</td>
<td align="center" width="33%">
<h3>Enrich</h3>
<sub>TMDB posters, backdrops, crew + cached locally.</sub>
</td>
<td align="center" width="33%">
<h3>Render</h3>
<sub>Static Next.js site with cinematic animation.</sub>
</td>
</tr>
</table>

</div>

---

## Features

| | |
|---|---|
| **Per-year chapters** | Every year in your diary becomes its own chapter with stats, superlatives, and a ranked top 30. |
| **Monthly standouts** | Each month gets a hero — driven by your own *Monthly Favourite* Letterboxd list when present. |
| **Your lists, wired in** | `Favourites`, `Best YYYY Watches`, and `Monthly Favourite` lists render as first-class ranked sections. |
| **Unique backdrops** | Every backdrop on the page is unique — no film ever repeats the same image in two spots. |
| **Review HTML preserved** | `<i>` / `<b>` tags in your Letterboxd reviews render as written, not escaped. |
| **Motion, everywhere** | Ken Burns on heroes, parallax on posters, `CountUp` on stats, filmstrip drift, reveal-on-scroll. |
| **TMDB cache** | The build script caches every TMDB lookup to `data/tmdb-cache.json` so reruns are instant. |
| **Static render** | The running site reads one `data/site.json`. No server, no DB, deploy anywhere. |

---

## Quick Start

> CineDex is personal by default — the committed `data/site.json` renders *my* watch history.
> To run it against yours, replace the Letterboxd dump and rebuild the data (see below).

```bash
# 1. Install
npm install

# 2. (Optional) Rebuild against your own Letterboxd data
cp .env.example .env.local   # paste your TMDB token and CSV dir
npm run data                 # parses CSVs + hits TMDB + writes data/site.json

# 3. Run it
npm run dev
```

Open <http://localhost:3000> and scroll.

If you skip step 2, the site still works — it just renders the bundled snapshot.

---

## Data Sources

You need two things to rebuild: a Letterboxd export and a TMDB token.

<table>
<tr>
  <th>Source</th>
  <th>How to get it</th>
  <th>Env var</th>
</tr>
<tr>
  <td><b>Letterboxd</b></td>
  <td>

  <a href="https://letterboxd.com/settings/data/">letterboxd.com/settings/data</a> → <em>Export your data</em> → unzip anywhere

  </td>
  <td><code>LETTERBOXD_DIR</code></td>
</tr>
<tr>
  <td><b>TMDB</b></td>
  <td>

  <a href="https://www.themoviedb.org/settings/api">themoviedb.org/settings/api</a> → request API access → copy the <b>v4 Read Access Token</b>

  </td>
  <td><code>TMDB_ACCESS_TOKEN</code></td>
</tr>
</table>

The pipeline reads these CSVs from `LETTERBOXD_DIR`:

```
diary.csv · reviews.csv · ratings.csv · profile.csv
lists/favourites.csv · lists/best-YYYY-watches.csv · lists/monthly-favourite.csv
```

Only `diary.csv` is strictly required. Every other file enriches the output if present.

---

## How It Works

```mermaid
flowchart LR
  A[Letterboxd CSV export] --> B[build-data.ts]
  B --> C[Parse diary, reviews, ratings, lists]
  C --> D[TMDB lookups<br/>posters, backdrops, crew]
  D --> E[(tmdb-cache.json)]
  E --> D
  D --> F[Aggregate stats<br/>per-month / per-year]
  F --> G[Pick unique backdrops]
  G --> H[(site.json)]
  H --> I[Next.js static render]
  I --> J[Hero · Years · Months · Lists · Stats]
```

The pipeline (`scripts/build-data.ts`):

1. **Parse** diary/reviews/ratings/profile + the four curated lists from your Letterboxd dump.
2. **Look up each unique film** on TMDB. Cache the response in `data/tmdb-cache.json` so
   reruns don't re-hit the API.
3. **Collect backdrops** — fetch `/movie/{id}/images` for every film and keep the
   highest-voted ones wider than 1280px.
4. **Aggregate** per-month and per-year buckets: counts, average rating, runtime totals,
   superlatives, decade/genre/language breakdowns.
5. **Resolve lists** — the Favourites list becomes the all-time top 30; `best-YYYY-watches`
   becomes each year's ranked section; `monthly-favourite` drives each month's standout
   hero.
6. **Pick unique backdrops** — `src/lib/picks.ts` tracks used image paths across the
   whole site so no backdrop is ever shown twice.
7. **Write** `data/site.json` — the single source of truth the running site reads.

---

## Tech Stack

<table>
<tr>
<td valign="top">

**Frontend**
- Next.js 16 (App Router, Turbopack)
- React 19
- Tailwind CSS 4
- Framer Motion 12

</td>
<td valign="top">

**Build pipeline**
- TypeScript 5 via [`tsx`](https://github.com/privatenumber/tsx)
- [`csv-parse`](https://csv.js.org/parse/) — Letterboxd CSV
- [TMDB REST API](https://developer.themoviedb.org/reference/intro/getting-started) — imagery + metadata
- Local JSON cache — no re-fetching

</td>
<td valign="top">

**Render**
- Static Next.js output
- [`server-only`](https://www.npmjs.com/package/server-only) — fs isolation
- CSS keyframes — filmstrip drift
- IntersectionObserver — count-ups

</td>
</tr>
</table>

---

## Project Structure

```
app/
├── src/
│   ├── app/
│   │   ├── page.tsx              # top-level scroll: hero, years, all-time top 30, stats
│   │   ├── layout.tsx            # fonts, globals
│   │   └── globals.css           # Tailwind + animation keyframes
│   ├── components/
│   │   ├── Hero.tsx              # cycling backdrop hero
│   │   ├── YearChapter.tsx       # per-year chapter shell
│   │   ├── MonthSection.tsx      # month heroes + diary list
│   │   ├── RankedList.tsx        # #1 hero + numbered poster grid
│   │   ├── FilmModal.tsx         # film detail overlay
│   │   ├── BackdropStrip.tsx     # drifting filmstrip
│   │   ├── CountUp.tsx           # stat number animation
│   │   ├── Superlatives.tsx      # highest-rated / longest / etc.
│   │   ├── YearStats.tsx         # per-year numbers grid
│   │   └── RichText.tsx          # renders Letterboxd review HTML safely
│   └── lib/
│       ├── types.ts              # DiaryEntry, TmdbFilm, YearBucket, ListItem…
│       ├── site.ts               # server-only site.json loader
│       ├── aggregate.ts          # per-year / per-month aggregation
│       ├── picks.ts              # unique-backdrop selection logic
│       ├── tmdb.ts               # TMDB client + types
│       └── format.ts             # pure formatters (runtime, ratings)
├── scripts/
│   └── build-data.ts             # CSV → TMDB → site.json pipeline
├── data/
│   ├── site.json                 # generated snapshot (committed)
│   └── tmdb-cache.json           # TMDB response cache (committed)
├── public/                       # static assets
├── next.config.ts
└── package.json
```

---

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the Next.js dev server on `:3000` with HMR. |
| `npm run build` | Produce an optimized production build. |
| `npm run start` | Serve the production build. |
| `npm run data` | Rebuild `data/site.json` from your Letterboxd dump + TMDB. |
| `npm run lint` | Run ESLint. |

---

## Configuration

<details>
<summary><b>Environment variables</b></summary>

| Variable | Required | Purpose |
|---|---|---|
| `TMDB_ACCESS_TOKEN` | for `npm run data` | TMDB v4 Read Access Token |
| `TMDB_API_KEY` | optional | legacy v3 key fallback |
| `LETTERBOXD_DIR` | for `npm run data` | absolute path to your unzipped Letterboxd export |

Only needed when rebuilding data. The rendered site reads `data/site.json` and needs no env.

</details>

<details>
<summary><b>Using your own Letterboxd data</b></summary>

1. Request an export from <a href="https://letterboxd.com/settings/data/">Letterboxd settings</a>.
2. Unzip it anywhere on disk.
3. Point `LETTERBOXD_DIR` at the folder and run `npm run data`.
4. Commit the regenerated `data/site.json` if you want to deploy it.

Your CSV dump never leaves your machine — it's read directly by the build script.

</details>

<details>
<summary><b>Customizing the list sections</b></summary>

The ranked sections are wired to specific Letterboxd lists by filename:

- `lists/favourites.csv` → all-time Top 30 hero section
- `lists/best-YYYY-watches.csv` → that year's ranked chapter section
- `lists/monthly-favourite.csv` → per-month standout heroes (month parsed from description)

Rename or add lists by editing `scripts/build-data.ts` — look for `parseListCsv` and
`resolveListRow`.

</details>

---

## Roadmap

- [x] Multi-year diary support (every year, not just 2025)
- [x] Per-month standout heroes
- [x] Ranked all-time + per-year top 30s from Letterboxd lists
- [x] Unique backdrop selection across the whole page
- [x] Review HTML rendering (italics, bold, links)
- [ ] Filter / search within diary
- [ ] Decade, genre, language deep-dive pages
- [ ] Shareable per-year poster image export
- [ ] Multi-user support (switchable `site.json` per profile)
- [ ] Dark / light theme toggle

Got an idea? Open an issue.

---

## Acknowledgments

- [**Letterboxd**](https://letterboxd.com/) — for making the diary exportable in the first place.
- [**TMDB**](https://www.themoviedb.org/) — for the posters, backdrops, and metadata that make the site feel cinematic.
- [**Next.js**](https://nextjs.org/) and [**Framer Motion**](https://www.framer.com/motion/) — for the render + animation stack.
- [**shields.io**](https://shields.io/) — badges above.

> This product uses the TMDB API but is not endorsed or certified by TMDB.

---

## License

[MIT](LICENSE) © CineDex contributors.

<div align="center">
<br/>
<sub>Built for the diary · Rendered for the screen.</sub>
</div>
