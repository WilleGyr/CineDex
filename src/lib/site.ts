import "server-only";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { SiteData } from "./types";

let cached: SiteData | null = null;

export function getSiteData(): SiteData {
  if (cached) return cached;
  const path = resolve(process.cwd(), "data/site.json");
  const raw = readFileSync(path, "utf8");
  cached = JSON.parse(raw) as SiteData;
  return cached;
}
