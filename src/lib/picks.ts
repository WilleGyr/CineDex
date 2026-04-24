import type { DiaryEntry, ListItem } from "./types";

export type BackdropPick = {
  entry: DiaryEntry;
  path: string;
};

export function pickOwnBackdrop(
  item: ListItem | undefined | null,
  used: Set<string>,
): string | null {
  if (!item?.tmdb) return null;
  const list = item.tmdb.backdrops ?? [];
  for (const p of list) {
    if (!used.has(p)) {
      used.add(p);
      return p;
    }
  }
  return item.tmdb.backdropPath ?? list[0] ?? null;
}

export function listItemToPick(
  item: ListItem | undefined | null,
  used: Set<string>,
): BackdropPick | null {
  if (!item?.entry) return null;
  const path = pickOwnBackdrop(item, used);
  if (!path) return null;
  return { entry: item.entry, path };
}

function filmKey(e: DiaryEntry): string {
  return e.tmdb ? `tmdb:${e.tmdb.id}` : `lb:${e.letterboxdUri}`;
}

export function entryKey(e: DiaryEntry): string {
  return filmKey(e);
}

function firstUnusedBackdrop(
  entry: DiaryEntry,
  used: Set<string>,
): string | null {
  const list = entry.tmdb?.backdrops ?? [];
  for (const path of list) {
    if (!used.has(path)) return path;
  }
  return null;
}

export function pickBackdrop(
  candidates: DiaryEntry[],
  used: Set<string>,
): BackdropPick | null {
  for (const e of candidates) {
    const path = firstUnusedBackdrop(e, used);
    if (path) {
      used.add(path);
      return { entry: e, path };
    }
  }
  // Fallback: any entry with any backdrop, even if path already used.
  for (const e of candidates) {
    const list = e.tmdb?.backdrops ?? [];
    if (list[0]) return { entry: e, path: list[0] };
    if (e.tmdb?.backdropPath) return { entry: e, path: e.tmdb.backdropPath };
  }
  return null;
}

/**
 * Round-robin pick up to `count` backdrops, taking up to `maxPerFilm` from
 * each candidate per pass. Gives variety while letting favourites reappear
 * multiple times (with different imagery).
 */
export function pickBackdrops(
  candidates: DiaryEntry[],
  count: number,
  used: Set<string>,
  maxPerFilm = 3,
): BackdropPick[] {
  const result: BackdropPick[] = [];
  const seenPerFilm = new Map<string, number>();

  for (let pass = 0; pass < maxPerFilm && result.length < count; pass++) {
    for (const entry of candidates) {
      if (result.length >= count) break;
      const key = filmKey(entry);
      const taken = seenPerFilm.get(key) ?? 0;
      if (taken >= maxPerFilm) continue;

      const path = firstUnusedBackdrop(entry, used);
      if (!path) continue;

      used.add(path);
      seenPerFilm.set(key, taken + 1);
      result.push({ entry, path });
    }
  }
  return result;
}
