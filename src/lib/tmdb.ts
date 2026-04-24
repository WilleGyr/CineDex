const BASE = "https://image.tmdb.org/t/p";

export function backdropUrl(
  path: string | null | undefined,
  size: "w780" | "w1280" | "original" = "w1280",
): string | null {
  if (!path) return null;
  return `${BASE}/${size}${path}`;
}

export function posterUrl(
  path: string | null | undefined,
  size: "w185" | "w342" | "w500" | "w780" | "original" = "w500",
): string | null {
  if (!path) return null;
  return `${BASE}/${size}${path}`;
}

export function profileUrl(
  path: string | null | undefined,
  size: "w185" | "w342" | "original" = "w185",
): string | null {
  if (!path) return null;
  return `${BASE}/${size}${path}`;
}
