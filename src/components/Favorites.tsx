import Image from "next/image";
import type { DiaryEntry } from "@/lib/types";
import type { BackdropPick } from "@/lib/picks";
import { backdropUrl } from "@/lib/tmdb";
import { FilmCard } from "./FilmCard";
import { Reveal, Stagger, StaggerItem } from "./Reveal";
import { Parallax } from "./Parallax";
import { entryKey } from "@/lib/picks";

type Props = {
  favorites: DiaryEntry[];
  hero?: BackdropPick | null;
  ambient?: BackdropPick | null;
  eyebrow?: string;
  title?: React.ReactNode;
  subtitle?: string;
};

export function Favorites({
  favorites,
  hero,
  ambient,
  eyebrow,
  title,
  subtitle,
}: Props) {
  if (favorites.length === 0) return null;

  const heroEntry = hero?.entry ?? null;
  const heroKey = heroEntry ? entryKey(heroEntry) : null;
  const restEntries = heroEntry
    ? favorites.filter((f) => entryKey(f) !== heroKey)
    : favorites;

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
          <div className="eyebrow mb-3">
            {eyebrow ?? "§ Five-star rotation"}
          </div>
          <h2 className="display-lg text-[clamp(2rem,4.5vw,4rem)]">
            {title ?? (
              <>
                The films that
                <span className="italic text-gold"> earned it</span>.
              </>
            )}
          </h2>
          <p className="text-paper-muted mt-4 max-w-lg">
            {subtitle ??
              `${favorites.length} first-watches that cleared the bar.`}
          </p>
        </Reveal>

        {heroEntry && (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-10">
            <Reveal direction="left" delay={0.15} className="lg:col-span-3">
              <FilmCard
                entry={heroEntry}
                variant="backdrop"
                backdropPathOverride={hero?.path ?? null}
                priority
              />
            </Reveal>
            <Reveal
              direction="right"
              delay={0.3}
              className="lg:col-span-2 flex flex-col justify-center gap-6"
            >
              {heroEntry.review && (
                <blockquote className="quote text-2xl md:text-3xl leading-snug">
                  &ldquo;{heroEntry.review}&rdquo;
                </blockquote>
              )}
              <div className="text-paper-muted text-sm">
                <div className="font-mono text-xs tracking-widest text-paper-dim mb-1">
                  ON
                </div>
                <div className="font-display text-lg">
                  {heroEntry.name}{" "}
                  <span className="text-paper-dim font-normal">
                    ({heroEntry.year})
                  </span>
                </div>
                {heroEntry.tmdb?.director && (
                  <div className="text-xs mt-1">
                    dir. {heroEntry.tmdb.director}
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        )}

        <Stagger
          className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4"
          stagger={0.05}
        >
          {restEntries.map((f) => (
            <StaggerItem key={f.letterboxdUri}>
              <FilmCard entry={f} variant="poster-small" />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
