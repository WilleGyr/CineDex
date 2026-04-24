import Image from "next/image";
import type { MonthBucket } from "@/lib/types";
import type { BackdropPick } from "@/lib/picks";
import { backdropUrl } from "@/lib/tmdb";
import { FilmCard } from "./FilmCard";
import { Stars } from "./Stars";
import { Reveal, Stagger, StaggerItem } from "./Reveal";
import { Parallax } from "./Parallax";
import { CountUp, CountUpHours } from "./CountUp";
import { RichText } from "./RichText";

type Props = {
  month: MonthBucket;
  heroPick?: BackdropPick | null;
  ambientPick?: BackdropPick | null;
};

export function MonthSection({ month, heroPick, ambientPick }: Props) {
  const heroFilm =
    heroPick?.entry ??
    month.stats.highestRated[0] ??
    month.films.find((f) => f.tmdb?.backdropPath) ??
    month.films[0];
  const heroBackdrop =
    heroPick?.path ?? heroFilm?.tmdb?.backdrops?.[0] ?? heroFilm?.tmdb?.backdropPath ?? null;
  const reviewed = month.stats.reviewed.slice(0, 2);

  return (
    <section
      id={month.key}
      className="relative scroll-mt-24 py-20 md:py-28 border-t border-line overflow-hidden"
    >
      {ambientPick?.path && (
        <Parallax
          amount={140}
          className="absolute inset-0 pointer-events-none opacity-[0.14] -z-0"
        >
          <div className="absolute inset-0">
            <Image
              src={backdropUrl(ambientPick.path, "w1280")!}
              alt=""
              fill
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-ink via-transparent to-ink" />
          </div>
        </Parallax>
      )}

      <div className="relative max-w-7xl mx-auto px-6 md:px-16">
        <Reveal direction="up">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <div className="eyebrow mb-2">
                Month {String(month.month).padStart(2, "0")} / 12
              </div>
              <h2 className="display-lg text-[clamp(2.5rem,6vw,5rem)]">
                {month.label.split(" ")[0]}
                <span className="text-paper-dim font-normal italic">
                  {" "}
                  {month.year}
                </span>
              </h2>
            </div>
            <div className="flex gap-8 md:gap-10 font-mono text-sm">
              <div>
                <div className="text-paper-dim text-[10px] uppercase tracking-widest mb-1">
                  Watched
                </div>
                <div className="text-2xl text-paper">
                  <CountUp to={month.stats.count} />
                </div>
              </div>
              <div>
                <div className="text-paper-dim text-[10px] uppercase tracking-widest mb-1">
                  Avg rating
                </div>
                <div className="text-2xl text-paper">
                  <CountUp to={month.stats.avgRating} decimals={1} />
                </div>
              </div>
              <div>
                <div className="text-paper-dim text-[10px] uppercase tracking-widest mb-1">
                  Runtime
                </div>
                <div className="text-2xl text-paper">
                  <CountUpHours minutes={month.stats.totalRuntimeMin} />
                </div>
              </div>
              <div className="hidden md:block">
                <div className="text-paper-dim text-[10px] uppercase tracking-widest mb-1">
                  ★ Five-star
                </div>
                <div className="text-2xl text-gold">
                  <CountUp to={month.stats.fiveStars.length} />
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {heroFilm && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
            <Reveal direction="left" delay={0.1} className="lg:col-span-2">
              <FilmCard
                entry={heroFilm}
                variant="backdrop"
                backdropPathOverride={heroBackdrop}
              />
            </Reveal>
            <Reveal
              direction="right"
              delay={0.2}
              className="flex flex-col justify-center gap-6"
            >
              <div>
                <div className="eyebrow mb-2">Month&rsquo;s standout</div>
                <div className="font-display text-2xl leading-tight">
                  {heroFilm.name}
                </div>
                <div className="mt-1 flex items-center gap-3">
                  <Stars rating={heroFilm.rating} size="sm" />
                  <span className="text-xs text-paper-muted">
                    {heroFilm.year}
                  </span>
                </div>
              </div>
              {reviewed.length > 0 &&
                reviewed.map((r) => (
                  <div
                    key={r.letterboxdUri}
                    className="border-l-2 border-gold/60 pl-4"
                  >
                    <p className="quote text-base md:text-lg leading-snug">
                      &ldquo;
                      <RichText html={r.review} />
                      &rdquo;
                    </p>
                    <div className="mt-1 font-mono text-[10px] text-paper-muted tracking-wider">
                      — on {r.name.toUpperCase()} ({r.year})
                    </div>
                  </div>
                ))}
            </Reveal>
          </div>
        )}

        {(month.stats.topGenres.length > 0 ||
          month.stats.topDirectors.length > 0) && (
          <Reveal delay={0.1}>
            <div className="mb-10 grid grid-cols-2 md:grid-cols-3 gap-6 text-sm">
              {month.stats.topGenres.length > 0 && (
                <div>
                  <div className="eyebrow mb-2">Top genres</div>
                  <div className="text-paper-muted">
                    {month.stats.topGenres.map(([g]) => g).join(" · ")}
                  </div>
                </div>
              )}
              {month.stats.topDirectors.length > 0 && (
                <div>
                  <div className="eyebrow mb-2">Most seen directors</div>
                  <div className="text-paper-muted">
                    {month.stats.topDirectors.map(([d]) => d).join(" · ")}
                  </div>
                </div>
              )}
              <div>
                <div className="eyebrow mb-2">First / rewatch</div>
                <div className="text-paper-muted">
                  {month.stats.firstWatches} · {month.stats.rewatches}
                </div>
              </div>
            </div>
          </Reveal>
        )}

        <Stagger
          className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 md:gap-4"
          stagger={0.035}
          amount={0.05}
        >
          {month.films.map((f) => (
            <StaggerItem key={f.letterboxdUri}>
              <FilmCard entry={f} variant="poster-small" />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
