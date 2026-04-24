"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import type { DiaryEntry } from "@/lib/types";
import { posterUrl } from "@/lib/tmdb";
import { Stars } from "./Stars";
import { FilmModal } from "./FilmModal";

type Variant = "poster" | "poster-small" | "backdrop";

export function FilmCard({
  entry,
  variant = "poster",
  priority = false,
  backdropPathOverride = null,
}: {
  entry: DiaryEntry;
  variant?: Variant;
  priority?: boolean;
  backdropPathOverride?: string | null;
}) {
  const [open, setOpen] = useState(false);

  const poster = posterUrl(entry.tmdb?.posterPath, "w500");

  if (variant === "poster-small") {
    return (
      <>
        <button
          onClick={() => setOpen(true)}
          className="group relative flex flex-col gap-2 text-left w-full hover-float"
          aria-label={`Open ${entry.name}`}
        >
          <div className="relative aspect-[2/3] w-full overflow-hidden rounded-md bg-ink-raised ring-1 ring-line group-hover:ring-line-strong transition-all">
            {poster ? (
              <Image
                src={poster}
                alt={entry.name}
                fill
                sizes="(max-width: 768px) 33vw, 180px"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-paper-dim text-xs p-2 text-center">
                {entry.name}
              </div>
            )}
            {entry.rewatch && (
              <div className="absolute top-2 left-2 font-mono text-[9px] tracking-wider bg-ink/80 backdrop-blur px-1.5 py-0.5 rounded">
                ↻
              </div>
            )}
            {entry.rating === 5 && (
              <div className="absolute top-2 right-2 text-gold text-sm drop-shadow-lg">
                ★
              </div>
            )}
          </div>
          <div className="px-0.5">
            <div className="font-display text-sm leading-tight truncate">
              {entry.name}
            </div>
            <div className="flex items-center justify-between mt-0.5">
              <span className="font-mono text-[10px] text-paper-muted">
                {entry.year}
              </span>
              <Stars rating={entry.rating} size="sm" />
            </div>
          </div>
        </button>
        <FilmModal entry={entry} open={open} onClose={() => setOpen(false)} />
      </>
    );
  }

  if (variant === "backdrop") {
    const path =
      backdropPathOverride ??
      entry.tmdb?.backdrops?.[0] ??
      entry.tmdb?.backdropPath ??
      null;
    const backdrop = path ? `https://image.tmdb.org/t/p/w1280${path}` : null;
    return (
      <>
        <motion.button
          onClick={() => setOpen(true)}
          whileHover={{ y: -4 }}
          className="group relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-ink-raised ring-1 ring-line text-left"
        >
          {backdrop && (
            <Image
              src={backdrop}
              alt={entry.name}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              priority={priority}
              className="object-cover transition-transform duration-1000 group-hover:scale-105"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-5 md:p-7">
            <div className="flex items-center gap-3 mb-1.5">
              <Stars rating={entry.rating} size="sm" />
              <span className="font-mono text-[10px] text-paper-muted">
                {entry.year} · {entry.tmdb?.director}
              </span>
            </div>
            <div className="font-display text-2xl md:text-3xl leading-tight">
              {entry.name}
            </div>
          </div>
        </motion.button>
        <FilmModal entry={entry} open={open} onClose={() => setOpen(false)} />
      </>
    );
  }

  // default poster
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="group relative flex flex-col gap-3 text-left w-full hover-float"
      >
        <div className="relative aspect-[2/3] w-full overflow-hidden rounded-md bg-ink-raised ring-1 ring-line group-hover:ring-line-strong transition-all">
          {poster ? (
            <Image
              src={poster}
              alt={entry.name}
              fill
              sizes="(max-width: 768px) 50vw, 280px"
              priority={priority}
              className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-paper-dim text-sm p-4 text-center">
              {entry.name}
            </div>
          )}
        </div>
        <div>
          <div className="font-display text-lg leading-tight">{entry.name}</div>
          <div className="flex items-center justify-between mt-1">
            <span className="font-mono text-[11px] text-paper-muted">
              {entry.year}
            </span>
            <Stars rating={entry.rating} size="sm" />
          </div>
        </div>
      </button>
      <FilmModal entry={entry} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
