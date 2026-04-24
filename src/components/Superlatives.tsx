import type { YearStats } from "@/lib/types";
import { formatRuntime } from "@/lib/format";
import { FilmCard } from "./FilmCard";
import { Reveal, Stagger, StaggerItem } from "./Reveal";

function Card({
  label,
  hint,
  entry,
}: {
  label: string;
  hint: string;
  entry: YearStats["longest"];
}) {
  if (!entry) return null;
  return (
    <StaggerItem className="flex flex-col gap-4">
      <div>
        <div className="eyebrow mb-1">{label}</div>
        <div className="font-mono text-xs text-paper-muted">{hint}</div>
      </div>
      <FilmCard entry={entry} variant="poster" />
    </StaggerItem>
  );
}

export function Superlatives({ stats }: { stats: YearStats }) {
  return (
    <section className="px-6 md:px-16 py-24 md:py-32">
      <div className="max-w-7xl mx-auto">
        <Reveal className="mb-14 max-w-2xl">
          <div className="eyebrow mb-3">§ Curiosities</div>
          <h2 className="display-lg text-[clamp(2rem,4.5vw,4rem)]">
            The edges of the
            <span className="italic text-gold"> canon</span>.
          </h2>
        </Reveal>
        <Stagger
          className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-10"
          stagger={0.1}
        >
          <Card
            label="Longest"
            hint={
              stats.longest?.tmdb?.runtime
                ? formatRuntime(stats.longest.tmdb.runtime)
                : ""
            }
            entry={stats.longest}
          />
          <Card
            label="Oldest"
            hint={stats.oldest ? String(stats.oldest.year) : ""}
            entry={stats.oldest}
          />
          <Card
            label="Newest"
            hint={stats.newest ? String(stats.newest.year) : ""}
            entry={stats.newest}
          />
          <Card
            label="Most-watched month"
            hint={
              stats.mostWatchedMonth
                ? `${stats.mostWatchedMonth.count} films in ${stats.mostWatchedMonth.label}`
                : ""
            }
            entry={stats.favoriteOfYear}
          />
        </Stagger>
      </div>
    </section>
  );
}
