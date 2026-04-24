"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import type { ListItem } from "@/lib/types";
import type { BackdropPick } from "@/lib/picks";
import { backdropUrl, posterUrl } from "@/lib/tmdb";
import { Stars } from "./Stars";
import { FilmModal } from "./FilmModal";
import { Reveal, Stagger, StaggerItem } from "./Reveal";
import { Parallax } from "./Parallax";
import { RichText } from "./RichText";

function listItemToEntry(item: ListItem) {
  // For the modal we need a DiaryEntry. If the user watched the film, we have one.
  // Otherwise synthesize a minimal entry from the list metadata + TMDB data.
  if (item.entry) return item.entry;
  return {
    letterboxdUri: item.listUrl,
    name: item.name,
    year: item.year,
    rating: null,
    rewatch: false,
    tags: [],
    review: null,
    watchedDate: "",
    entryDate: "",
    tmdb: item.tmdb,
  };
}

function RankTile({
  item,
  onClick,
  priority = false,
}: {
  item: ListItem;
  onClick: () => void;
  priority?: boolean;
}) {
  const poster = posterUrl(item.tmdb?.posterPath, "w500");
  const pos = String(item.position).padStart(2, "0");

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
      className="group relative flex flex-col gap-2 text-left w-full"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-md bg-ink-raised ring-1 ring-line group-hover:ring-line-strong transition-all">
        {poster ? (
          <Image
            src={poster}
            alt={item.name}
            fill
            sizes="(max-width: 768px) 33vw, 180px"
            priority={priority}
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-paper-dim text-xs p-2 text-center">
            {item.name}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/10 to-transparent" />
        <div className="absolute bottom-2 left-2 flex items-baseline gap-1.5">
          <span
            className={`font-display text-3xl md:text-4xl leading-none drop-shadow-lg ${
              item.position <= 3
                ? "text-gold"
                : "text-paper"
            }`}
          >
            {pos}
          </span>
        </div>
      </div>
      <div className="px-0.5">
        <div className="font-display text-sm leading-tight truncate">
          {item.name}
        </div>
        <div className="flex items-center justify-between mt-0.5">
          <span className="font-mono text-[10px] text-paper-muted">
            {item.year}
          </span>
          {item.entry?.rating !== null && item.entry?.rating !== undefined && (
            <Stars rating={item.entry.rating} size="sm" />
          )}
        </div>
      </div>
    </motion.button>
  );
}

type Props = {
  items: ListItem[];
  heroBackdropPath?: string | null;
  ambient?: BackdropPick | null;
  eyebrow?: string;
  title?: React.ReactNode;
  subtitle?: string;
};

export function RankedList({
  items,
  heroBackdropPath,
  ambient,
  eyebrow,
  title,
  subtitle,
}: Props) {
  const [openUri, setOpenUri] = useState<string | null>(null);

  if (items.length === 0) return null;

  const sorted = [...items].sort((a, b) => a.position - b.position);
  const hero = sorted[0];
  const rest = sorted.slice(1);

  const heroBackdrop =
    heroBackdropPath ??
    hero.tmdb?.backdrops?.[0] ??
    hero.tmdb?.backdropPath ??
    null;

  const heroEntry = listItemToEntry(hero);
  const openEntry =
    openUri === null
      ? null
      : sorted
          .map(listItemToEntry)
          .find((e) => e.letterboxdUri === openUri) ?? null;

  return (
    <section className="relative py-24 md:py-32 overflow-hidden">
      {ambient?.path && (
        <Parallax
          amount={100}
          className="absolute inset-0 pointer-events-none opacity-20 -z-0"
        >
          <div className="absolute inset-0">
            <Image
              src={backdropUrl(ambient.path, "w1280")!}
              alt=""
              fill
              sizes="100vw"
              className="object-cover blur-3xl scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-ink via-transparent to-ink" />
          </div>
        </Parallax>
      )}

      <div className="relative max-w-7xl mx-auto px-6 md:px-16">
        <Reveal className="mb-14 max-w-2xl">
          {eyebrow && <div className="eyebrow mb-3">{eyebrow}</div>}
          {title && (
            <h2 className="display-lg text-[clamp(2rem,4.5vw,4rem)]">
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="text-paper-muted mt-4 max-w-lg">{subtitle}</p>
          )}
        </Reveal>

        {/* #1 hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-14">
          <Reveal direction="left" delay={0.1} className="lg:col-span-8">
            <motion.button
              onClick={() => setOpenUri(heroEntry.letterboxdUri)}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
              className="group relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-ink-raised ring-1 ring-line hover:ring-gold/60 transition-all text-left"
            >
              {heroBackdrop && (
                <Image
                  src={backdropUrl(heroBackdrop, "original")!}
                  alt={hero.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  quality={90}
                  className="object-cover transition-transform duration-1000 group-hover:scale-[1.03]"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
              <div className="absolute top-5 left-6 md:top-8 md:left-10 flex items-start gap-5">
                <span className="font-display text-[clamp(4rem,10vw,10rem)] leading-none text-gold drop-shadow-2xl">
                  01
                </span>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                <div className="eyebrow mb-2 text-paper">#1 · THE ABSOLUTE FAVOURITE</div>
                <div className="font-display text-3xl md:text-5xl leading-tight">
                  {hero.name}
                </div>
                <div className="mt-2 flex items-center gap-3">
                  {hero.entry?.rating !== null &&
                    hero.entry?.rating !== undefined && (
                      <Stars rating={hero.entry.rating} size="sm" />
                    )}
                  <span className="font-mono text-[11px] text-paper-muted">
                    {hero.year}
                    {hero.tmdb?.director ? ` · ${hero.tmdb.director}` : ""}
                  </span>
                </div>
              </div>
            </motion.button>
          </Reveal>

          <Reveal
            direction="right"
            delay={0.25}
            className="lg:col-span-4 flex flex-col justify-center gap-4"
          >
            {hero.entry?.review ? (
              <blockquote className="quote text-2xl md:text-3xl leading-snug">
                &ldquo;
                <RichText html={hero.entry.review} />
                &rdquo;
              </blockquote>
            ) : hero.tmdb?.tagline ? (
              <blockquote className="quote text-xl md:text-2xl leading-snug text-paper-muted">
                &ldquo;{hero.tmdb.tagline}&rdquo;
              </blockquote>
            ) : null}
            {hero.tmdb?.overview && (
              <p className="text-sm text-paper-muted leading-relaxed">
                {hero.tmdb.overview.slice(0, 240)}
                {hero.tmdb.overview.length > 240 ? "…" : ""}
              </p>
            )}
          </Reveal>
        </div>

        {/* Positions 2-30 as numbered poster grid */}
        <Stagger
          className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-6 xl:grid-cols-8 gap-3 md:gap-5"
          stagger={0.03}
          amount={0.02}
        >
          {rest.map((item) => (
            <StaggerItem key={`${item.position}-${item.listUrl}`}>
              <RankTile
                item={item}
                onClick={() =>
                  setOpenUri(listItemToEntry(item).letterboxdUri)
                }
              />
            </StaggerItem>
          ))}
        </Stagger>
      </div>

      {openEntry && (
        <FilmModal
          entry={openEntry}
          open={!!openEntry}
          onClose={() => setOpenUri(null)}
        />
      )}
    </section>
  );
}
