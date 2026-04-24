import Image from "next/image";
import type { BackdropPick } from "@/lib/picks";
import { backdropUrl } from "@/lib/tmdb";
import { Reveal } from "./Reveal";

type Props = {
  picks: BackdropPick[];
  eyebrow?: string;
  title?: React.ReactNode;
  subtitle?: string;
};

export function BackdropStrip({ picks, eyebrow, title, subtitle }: Props) {
  if (picks.length === 0) return null;

  const duplicate = picks.length >= 6;
  const track = duplicate ? [...picks, ...picks] : picks;

  return (
    <section className="relative py-20 md:py-28 overflow-hidden">
      {(eyebrow || title || subtitle) && (
        <div className="relative max-w-7xl mx-auto px-6 md:px-16 mb-10 md:mb-12">
          <Reveal className="max-w-2xl">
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
        </div>
      )}

      <div className="relative">
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-16 md:w-40 bg-gradient-to-r from-ink to-transparent z-10" />
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-16 md:w-40 bg-gradient-to-l from-ink to-transparent z-10" />

        <div className={`flex gap-4 md:gap-6 px-6 md:px-10 ${duplicate ? "strip-drift" : ""}`}>
          {track.map((pick, idx) => (
            <a
              key={`${pick.entry.letterboxdUri}-${pick.path}-${idx}`}
              href={pick.entry.letterboxdUri}
              target="_blank"
              rel="noreferrer"
              className="group relative flex-shrink-0 aspect-[16/9] w-[70vw] md:w-[42vw] lg:w-[32vw] overflow-hidden rounded-lg ring-1 ring-line hover:ring-gold/60 transition-all"
            >
              <Image
                src={backdropUrl(pick.path, "w1280")!}
                alt={pick.entry.name}
                fill
                sizes="(max-width: 768px) 70vw, 42vw"
                className="object-cover transition-transform duration-1000 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/10 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5 md:p-6">
                <div className="font-display text-xl md:text-2xl leading-tight">
                  {pick.entry.name}
                </div>
                <div className="font-mono text-[10px] text-paper-muted mt-1">
                  {pick.entry.year}
                  {pick.entry.tmdb?.director
                    ? ` · ${pick.entry.tmdb.director}`
                    : ""}
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
