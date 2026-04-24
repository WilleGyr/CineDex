import { config as loadEnv } from "dotenv";
loadEnv({ path: ".env.local" });

import { parse } from "csv-parse/sync";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import type {
  DiaryEntry,
  TmdbFilm,
  SiteData,
  YearBucket,
  ListItem,
} from "../src/lib/types.ts";
import { buildMonths, computeYearStats } from "../src/lib/aggregate.ts";

const LB_DIR = resolve(
  process.cwd(),
  process.env.LETTERBOXD_DIR ||
    "../letterboxd-williamgyrulf-2026-04-24-18-49-utc",
);
const TMDB_TOKEN = process.env.TMDB_ACCESS_TOKEN!;
const DATA_DIR = resolve(process.cwd(), "data");
const CACHE_FILE = join(DATA_DIR, "tmdb-cache.json");
const OUTPUT_FILE = join(DATA_DIR, "site.json");

if (!TMDB_TOKEN) throw new Error("TMDB_ACCESS_TOKEN not set");
if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });

type TmdbCache = Record<string, TmdbFilm | null>;
const cache: TmdbCache = existsSync(CACHE_FILE)
  ? JSON.parse(readFileSync(CACHE_FILE, "utf8"))
  : {};

function saveCache() {
  writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2));
}

async function tmdb<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`https://api.themoviedb.org/3${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${TMDB_TOKEN}`, Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`TMDB ${res.status}: ${await res.text()}`);
  return res.json() as Promise<T>;
}

type SearchResult = {
  results: {
    id: number;
    title: string;
    release_date: string;
    popularity: number;
  }[];
};

type MovieDetail = {
  id: number;
  title: string;
  overview: string;
  runtime: number | null;
  poster_path: string | null;
  backdrop_path: string | null;
  genres: { name: string }[];
  release_date: string;
  vote_average: number;
  tagline: string;
  credits: {
    cast: { name: string; character: string; profile_path: string | null; order: number }[];
    crew: { name: string; job: string }[];
  };
  images: {
    backdrops: {
      file_path: string;
      vote_average: number;
      iso_639_1: string | null;
      width: number;
      height: number;
    }[];
  };
};

function collectBackdrops(
  images: MovieDetail["images"] | undefined,
  primary: string | null,
): string[] {
  const list = images?.backdrops ?? [];
  const filtered = list
    .filter((b) => b.width >= 1280)
    .filter((b) => !b.iso_639_1)
    .sort((a, b) => b.vote_average - a.vote_average)
    .map((b) => b.file_path)
    .slice(0, 10);
  const set = new Set<string>();
  const result: string[] = [];
  if (primary) {
    set.add(primary);
    result.push(primary);
  }
  for (const p of filtered) {
    if (set.has(p)) continue;
    set.add(p);
    result.push(p);
  }
  return result;
}

async function fetchImages(id: number): Promise<MovieDetail["images"]> {
  return tmdb<MovieDetail["images"]>(`/movie/${id}/images`, {
    include_image_language: "null,en",
  });
}

async function lookupFilm(name: string, year: number): Promise<TmdbFilm | null> {
  const cacheKey = `${name}::${year}`;
  const cached = cache[cacheKey];

  // Backfill `backdrops` onto cached entries that were saved before we fetched images.
  if (cached !== undefined) {
    if (!cached) return null;
    if (!cached.backdrops || cached.backdrops.length === 0) {
      try {
        const images = await fetchImages(cached.id);
        cached.backdrops = collectBackdrops(images, cached.backdropPath);
        cache[cacheKey] = cached;
      } catch (e) {
        cached.backdrops = cached.backdropPath ? [cached.backdropPath] : [];
      }
    }
    return cached;
  }

  try {
    let search = await tmdb<SearchResult>("/search/movie", {
      query: name,
      year: String(year),
      include_adult: "false",
    });
    if (search.results.length === 0) {
      search = await tmdb<SearchResult>("/search/movie", {
        query: name,
        include_adult: "false",
      });
    }
    if (search.results.length === 0) {
      cache[cacheKey] = null;
      return null;
    }
    const best = search.results.sort((a, b) => {
      const ay = Number((a.release_date || "").slice(0, 4));
      const by = Number((b.release_date || "").slice(0, 4));
      const aDiff = Math.abs(ay - year);
      const bDiff = Math.abs(by - year);
      if (aDiff !== bDiff) return aDiff - bDiff;
      return b.popularity - a.popularity;
    })[0];

    const detail = await tmdb<MovieDetail>(`/movie/${best.id}`, {
      append_to_response: "credits,images",
      include_image_language: "null,en",
    });

    const director =
      detail.credits.crew.find((c) => c.job === "Director")?.name ?? null;

    const film: TmdbFilm = {
      id: detail.id,
      title: detail.title,
      overview: detail.overview,
      runtime: detail.runtime,
      posterPath: detail.poster_path,
      backdropPath: detail.backdrop_path,
      backdrops: collectBackdrops(detail.images, detail.backdrop_path),
      genres: detail.genres.map((g) => g.name),
      director,
      cast: detail.credits.cast
        .sort((a, b) => a.order - b.order)
        .slice(0, 6)
        .map((c) => ({
          name: c.name,
          character: c.character,
          profilePath: c.profile_path,
        })),
      releaseDate: detail.release_date,
      voteAverage: detail.vote_average,
      tagline: detail.tagline || null,
    };
    cache[cacheKey] = film;
    return film;
  } catch (e) {
    console.warn(`TMDB lookup failed for ${name} (${year}):`, e);
    return null;
  }
}

type DiaryRow = {
  Date: string;
  Name: string;
  Year: string;
  "Letterboxd URI": string;
  Rating: string;
  Rewatch: string;
  Tags: string;
  "Watched Date": string;
};
type ReviewRow = DiaryRow & { Review: string };

function parseCsv<T>(file: string): T[] {
  const raw = readFileSync(join(LB_DIR, file), "utf8");
  return parse(raw, { columns: true, skip_empty_lines: true }) as T[];
}

type ListRow = {
  Position: string;
  Name: string;
  Year: string;
  URL: string;
  Description: string;
};

function parseListCsv(filename: string): ListRow[] {
  const path = join(LB_DIR, "lists", filename);
  if (!existsSync(path)) {
    console.warn(`List file not found: ${filename}`);
    return [];
  }
  const raw = readFileSync(path, "utf8");
  const marker = "\nPosition,Name,Year,URL,Description";
  const idx = raw.indexOf(marker);
  if (idx === -1) return [];
  const body = raw.slice(idx + 1);
  return parse(body, { columns: true, skip_empty_lines: true }) as ListRow[];
}

function extractMonthYear(description: string): string | null {
  // Look for 'title="Month YYYY"' first, then fall back to link text.
  const titleMatch = description.match(/title="([A-Za-z]+ \d{4})"/);
  if (titleMatch) return normalizeMonthKey(titleMatch[1]);
  const textMatch = description.match(/>([A-Za-z]+ \d{4})</);
  if (textMatch) return normalizeMonthKey(textMatch[1]);
  return null;
}

const MONTH_NAME_TO_NUM: Record<string, string> = {
  January: "01", February: "02", March: "03", April: "04",
  May: "05", June: "06", July: "07", August: "08",
  September: "09", October: "10", November: "11", December: "12",
};

function normalizeMonthKey(monthYear: string): string | null {
  const [month, year] = monthYear.split(" ");
  const num = MONTH_NAME_TO_NUM[month];
  if (!num || !year) return null;
  return `${year}-${num}`;
}

async function main() {
  console.log(`Reading Letterboxd export from: ${LB_DIR}`);
  const diaryRows = parseCsv<DiaryRow>("diary.csv");
  const reviewRows = parseCsv<ReviewRow>("reviews.csv");
  const profileRow = parseCsv<{
    Username: string;
    "Given Name": string;
    "Family Name": string;
    Location: string;
  }>("profile.csv")[0];

  const reviewByUri = new Map(reviewRows.map((r) => [r["Letterboxd URI"], r.Review]));

  console.log(`Parsed ${diaryRows.length} diary entries, ${reviewRows.length} reviews`);

  const uniqueFilms = new Map<string, { name: string; year: number }>();
  for (const r of diaryRows) {
    const key = `${r.Name}::${r.Year}`;
    if (!uniqueFilms.has(key)) {
      uniqueFilms.set(key, { name: r.Name, year: Number(r.Year) });
    }
  }
  console.log(`Unique films across all years: ${uniqueFilms.size}`);

  let done = 0;
  const startingSize = Object.keys(cache).length;
  for (const { name, year } of uniqueFilms.values()) {
    await lookupFilm(name, year);
    done++;
    if (done % 25 === 0) {
      console.log(`  ${done}/${uniqueFilms.size} enriched`);
      saveCache();
    }
  }
  saveCache();
  console.log(
    `Enriched ${done} films (cache grew by ${Object.keys(cache).length - startingSize})`,
  );

  const allEntries: DiaryEntry[] = diaryRows.map((r) => {
    const key = `${r.Name}::${r.Year}`;
    const tmdbFilm = cache[key] ?? null;
    const tags = r.Tags
      ? r.Tags.split(",").map((t) => t.trim()).filter(Boolean)
      : [];
    return {
      letterboxdUri: r["Letterboxd URI"],
      name: r.Name,
      year: Number(r.Year),
      rating: r.Rating ? Number(r.Rating) : null,
      rewatch: r.Rewatch.trim().toLowerCase() === "yes",
      tags,
      review: reviewByUri.get(r["Letterboxd URI"]) || null,
      watchedDate: r["Watched Date"],
      entryDate: r.Date,
      tmdb: tmdbFilm,
    };
  });

  allEntries.sort((a, b) => a.watchedDate.localeCompare(b.watchedDate));

  // Group by watched-year
  const byYear = new Map<number, DiaryEntry[]>();
  for (const e of allEntries) {
    const y = Number(e.watchedDate.slice(0, 4));
    if (!byYear.has(y)) byYear.set(y, []);
    byYear.get(y)!.push(e);
  }

  const years: YearBucket[] = [];
  for (const [year, entries] of [...byYear.entries()].sort((a, b) => a[0] - b[0])) {
    const months = buildMonths(entries);
    const stats = computeYearStats(entries, months);
    const favorites = entries
      .filter((e) => e.rating === 5 && !e.rewatch)
      .slice(0, 8);
    years.push({ year, entries, months, stats, favorites, topList: [] });
    console.log(
      `  ${year}: ${entries.length} entries · ${months.length} months · avg ${stats.avgRating.toFixed(2)}`,
    );
  }

  // All-time
  const allTime = computeYearStats(allEntries, years.flatMap((y) => y.months));
  const allTimeFavorites = allEntries
    .filter((e) => e.rating === 5 && !e.rewatch)
    .sort((a, b) => a.watchedDate.localeCompare(b.watchedDate))
    .slice(0, 12);

  // --- User-curated lists ---
  // Build a lookup so list entries can link back to their diary/TMDB data.
  const latestEntryByFilm = new Map<string, DiaryEntry>();
  for (const e of allEntries) {
    const key = `${e.name}::${e.year}`;
    // Keep the first-watch (earliest date). If rewatched, diary data still matches.
    const existing = latestEntryByFilm.get(key);
    if (!existing || e.watchedDate < existing.watchedDate) {
      latestEntryByFilm.set(key, e);
    }
  }

  async function resolveListRow(r: ListRow): Promise<ListItem> {
    const year = Number(r.Year);
    const key = `${r.Name}::${year}`;
    const entry = latestEntryByFilm.get(key) ?? null;
    // Ensure we have TMDB data — fetches & caches if not already present.
    const tmdbFilm = await lookupFilm(r.Name, year);
    return {
      position: Number(r.Position),
      name: r.Name,
      year,
      listUrl: r.URL,
      note: r.Description ? r.Description : null,
      entry,
      tmdb: tmdbFilm,
    };
  }

  console.log("Parsing user lists…");
  const favRows = parseListCsv("favourites.csv");
  const monthlyRows = parseListCsv("monthly-favourite.csv");
  const yearListFiles: Record<number, string> = {
    2025: "best-2025-watches.csv",
    2026: "best-2026-watches.csv",
  };

  const favouriteList = await Promise.all(favRows.map(resolveListRow));

  const monthlyFavourite: Record<string, ListItem> = {};
  for (const r of monthlyRows) {
    const monthKey = extractMonthYear(r.Description);
    if (!monthKey) {
      console.warn(`  monthly: could not extract month from "${r.Name}"`);
      continue;
    }
    monthlyFavourite[monthKey] = await resolveListRow(r);
  }
  console.log(
    `  favourites=${favouriteList.length} · monthly=${Object.keys(monthlyFavourite).length}`,
  );

  for (const bucket of years) {
    const filename = yearListFiles[bucket.year];
    if (!filename) {
      bucket.topList = [];
      continue;
    }
    const rows = parseListCsv(filename);
    bucket.topList = await Promise.all(rows.map(resolveListRow));
    console.log(`  ${bucket.year} top list: ${bucket.topList.length}`);
  }
  saveCache();

  const site: SiteData = {
    profile: {
      name: `${profileRow["Given Name"]} ${profileRow["Family Name"]}`.trim(),
      username: profileRow.Username,
      location: profileRow.Location,
    },
    years,
    allTime,
    allTimeFavorites,
    favouriteList,
    monthlyFavourite,
  };

  writeFileSync(OUTPUT_FILE, JSON.stringify(site, null, 2));
  console.log(
    `Wrote ${OUTPUT_FILE} (${allEntries.length} entries across ${years.length} years)`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
