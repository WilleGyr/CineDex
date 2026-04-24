"use client";

import Image from "next/image";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { DiaryEntry } from "@/lib/types";
import { backdropUrl, posterUrl, profileUrl } from "@/lib/tmdb";
import { formatRuntime } from "@/lib/format";
import { Stars } from "./Stars";
import { RichText } from "./RichText";

type Props = {
  entry: DiaryEntry;
  open: boolean;
  onClose: () => void;
};

export function FilmModal({ entry, open, onClose }: Props) {
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  const t = entry.tmdb;
  const backdrop = backdropUrl(t?.backdropPath, "original");
  const poster = posterUrl(t?.posterPath, "w500");

  const watchedDate = new Date(entry.watchedDate).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 overflow-y-auto bg-ink/90 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
            className="relative min-h-screen"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Backdrop hero */}
            {backdrop && (
              <div className="relative h-[50vh] md:h-[65vh] w-full overflow-hidden">
                <Image
                  src={backdrop}
                  alt=""
                  fill
                  sizes="100vw"
                  quality={90}
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/20" />
                <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-transparent to-ink/30" />
              </div>
            )}

            <button
              onClick={onClose}
              aria-label="Close"
              className="fixed top-5 right-5 z-20 w-11 h-11 rounded-full bg-ink/70 backdrop-blur border border-line hover:border-line-strong flex items-center justify-center text-lg hover:text-gold transition-colors"
            >
              ×
            </button>

            <div className="relative -mt-48 md:-mt-64 px-6 md:px-16 pb-24 max-w-7xl mx-auto">
              <div className="flex flex-col md:flex-row gap-8 md:gap-12">
                {poster && (
                  <div className="relative w-44 md:w-64 shrink-0 aspect-[2/3] rounded-lg overflow-hidden ring-1 ring-line-strong shadow-2xl">
                    <Image
                      src={poster}
                      alt={entry.name}
                      fill
                      sizes="256px"
                      className="object-cover"
                    />
                  </div>
                )}

                <div className="flex-1 min-w-0 pt-4 md:pt-16">
                  <div className="eyebrow mb-3">
                    Watched {watchedDate}
                    {entry.rewatch && " · rewatch"}
                  </div>
                  <h2 className="display-lg text-[clamp(2.25rem,5vw,4.5rem)]">
                    {entry.name}
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-paper-muted">
                    <span className="font-mono text-sm">{entry.year}</span>
                    {t?.runtime && (
                      <>
                        <span className="text-paper-dim">·</span>
                        <span className="font-mono text-sm">
                          {formatRuntime(t.runtime)}
                        </span>
                      </>
                    )}
                    {t?.director && (
                      <>
                        <span className="text-paper-dim">·</span>
                        <span className="text-sm">dir. {t.director}</span>
                      </>
                    )}
                  </div>

                  {t?.tagline && (
                    <p className="mt-6 quote text-xl md:text-2xl text-paper-muted max-w-2xl">
                      &ldquo;{t.tagline}&rdquo;
                    </p>
                  )}

                  <div className="mt-6 flex items-center gap-6">
                    <div>
                      <div className="eyebrow mb-1">Your rating</div>
                      <Stars rating={entry.rating} size="lg" />
                    </div>
                    {t?.voteAverage ? (
                      <div>
                        <div className="eyebrow mb-1">TMDB</div>
                        <div className="font-display text-lg">
                          {t.voteAverage.toFixed(1)}
                          <span className="text-paper-dim text-sm"> / 10</span>
                        </div>
                      </div>
                    ) : null}
                  </div>

                  {t?.genres && t.genres.length > 0 && (
                    <div className="mt-6 flex flex-wrap gap-2">
                      {t.genres.map((g) => (
                        <span
                          key={g}
                          className="px-3 py-1 rounded-full border border-line text-xs font-mono tracking-wide text-paper-muted"
                        >
                          {g}
                        </span>
                      ))}
                    </div>
                  )}

                  {entry.review && (
                    <div className="mt-10 max-w-2xl">
                      <div className="eyebrow mb-3">Your review</div>
                      <p className="quote text-xl md:text-2xl leading-snug text-paper">
                        &ldquo;
                        <RichText html={entry.review} />
                        &rdquo;
                      </p>
                    </div>
                  )}

                  {t?.overview && (
                    <div className="mt-10 max-w-2xl">
                      <div className="eyebrow mb-3">Synopsis</div>
                      <p className="text-paper-muted leading-relaxed">
                        {t.overview}
                      </p>
                    </div>
                  )}

                  {t?.cast && t.cast.length > 0 && (
                    <div className="mt-12">
                      <div className="eyebrow mb-4">Cast</div>
                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
                        {t.cast.map((c) => (
                          <div key={c.name} className="flex flex-col gap-2">
                            <div className="relative aspect-[2/3] rounded bg-ink-raised overflow-hidden ring-1 ring-line">
                              {c.profilePath ? (
                                <Image
                                  src={profileUrl(c.profilePath, "w185")!}
                                  alt={c.name}
                                  fill
                                  sizes="120px"
                                  className="object-cover grayscale hover:grayscale-0 transition-all duration-500"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center text-paper-dim text-xs">
                                  {c.name
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")}
                                </div>
                              )}
                            </div>
                            <div>
                              <div className="text-xs font-medium truncate">
                                {c.name}
                              </div>
                              <div className="text-[10px] text-paper-dim truncate">
                                {c.character}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {entry.tags.length > 0 && (
                    <div className="mt-10">
                      <div className="eyebrow mb-3">Tags</div>
                      <div className="flex flex-wrap gap-2">
                        {entry.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-xs font-mono text-paper-muted"
                          >
                            #{tag.replace(/\s+/g, "-")}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-12 pt-8 border-t border-line">
                    <a
                      href={entry.letterboxdUri}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-xs tracking-[0.2em] text-paper-muted hover:text-gold transition-colors"
                    >
                      VIEW ON LETTERBOXD →
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
