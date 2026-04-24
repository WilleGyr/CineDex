import type {
  DiaryEntry,
  MonthBucket,
  MonthStats,
  YearStats,
} from "./types.ts";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function topCounts(items: string[], limit = 3): [string, number][] {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(item, (counts.get(item) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
}

function decadeOf(year: number): string {
  return `${Math.floor(year / 10) * 10}s`;
}

function computeMonthStats(films: DiaryEntry[]): MonthStats {
  const rated = films.filter((f) => f.rating !== null);
  const avgRating =
    rated.length > 0
      ? rated.reduce((a, f) => a + (f.rating ?? 0), 0) / rated.length
      : 0;

  const runtime = films
    .map((f) => f.tmdb?.runtime ?? 0)
    .reduce((a, b) => a + b, 0);

  const genres = films.flatMap((f) => f.tmdb?.genres ?? []);
  const directors = films
    .map((f) => f.tmdb?.director)
    .filter((d): d is string => !!d);
  const decades = films.map((f) => decadeOf(f.year));

  const unique = new Set(films.map((f) => `${f.name}::${f.year}`));

  const fiveStars = films.filter((f) => f.rating === 5);
  const highestRated = [...films]
    .filter((f) => f.rating !== null)
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    .slice(0, 6);
  const reviewed = films.filter((f) => f.review && f.review.trim().length > 0);

  return {
    count: films.length,
    uniqueFilms: unique.size,
    firstWatches: films.filter((f) => !f.rewatch).length,
    rewatches: films.filter((f) => f.rewatch).length,
    avgRating,
    totalRuntimeMin: runtime,
    topGenres: topCounts(genres),
    topDirectors: topCounts(directors),
    topDecades: topCounts(decades),
    fiveStars,
    highestRated,
    reviewed,
  };
}

export function buildMonths(entries: DiaryEntry[]): MonthBucket[] {
  const byKey = new Map<string, DiaryEntry[]>();
  for (const e of entries) {
    const d = new Date(e.watchedDate);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key)!.push(e);
  }

  const months: MonthBucket[] = [];
  for (const [key, films] of byKey) {
    const [yStr, mStr] = key.split("-");
    const year = Number(yStr);
    const month = Number(mStr);
    months.push({
      year,
      month,
      key,
      label: `${MONTH_NAMES[month - 1]} ${year}`,
      films,
      stats: computeMonthStats(films),
    });
  }
  months.sort((a, b) => a.key.localeCompare(b.key));
  return months;
}

export function computeYearStats(
  entries: DiaryEntry[],
  months: MonthBucket[],
): YearStats {
  const rated = entries.filter((e) => e.rating !== null);
  const avgRating =
    rated.length > 0
      ? rated.reduce((a, f) => a + (f.rating ?? 0), 0) / rated.length
      : 0;

  const runtime = entries
    .map((e) => e.tmdb?.runtime ?? 0)
    .reduce((a, b) => a + b, 0);

  const genres = entries.flatMap((e) => e.tmdb?.genres ?? []);
  const directors = entries
    .map((e) => e.tmdb?.director)
    .filter((d): d is string => !!d);
  const decades = entries.map((e) => decadeOf(e.year));

  const unique = new Set(entries.map((e) => `${e.name}::${e.year}`));

  const fiveStars = entries.filter((e) => e.rating === 5);
  const fourHalfPlus = entries
    .filter((e) => (e.rating ?? 0) >= 4.5)
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));

  let mostWatchedMonth: { label: string; count: number } | null = null;
  for (const m of months) {
    if (!mostWatchedMonth || m.films.length > mostWatchedMonth.count) {
      mostWatchedMonth = { label: m.label, count: m.films.length };
    }
  }

  const longest = entries
    .filter((e) => e.tmdb?.runtime)
    .sort((a, b) => (b.tmdb?.runtime ?? 0) - (a.tmdb?.runtime ?? 0))[0] ?? null;
  const oldest = [...entries].sort((a, b) => a.year - b.year)[0] ?? null;
  const newest = [...entries].sort((a, b) => b.year - a.year)[0] ?? null;

  const favoriteOfYear =
    [...entries]
      .filter((e) => e.rating === 5 && !e.rewatch)
      .sort((a, b) =>
        (b.review ? 1 : 0) - (a.review ? 1 : 0),
      )[0] ?? null;

  return {
    count: entries.length,
    uniqueFilms: unique.size,
    avgRating,
    totalRuntimeMin: runtime,
    firstWatches: entries.filter((e) => !e.rewatch).length,
    rewatches: entries.filter((e) => e.rewatch).length,
    reviews: entries.filter((e) => e.review && e.review.trim().length > 0).length,
    topGenres: topCounts(genres, 5),
    topDirectors: topCounts(directors, 5),
    topDecades: topCounts(decades, 5),
    fiveStars,
    fourHalfPlus,
    favoriteOfYear,
    mostWatchedMonth,
    longest,
    oldest,
    newest,
  };
}
