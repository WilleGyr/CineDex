import type { YearStats as YearStatsType } from "@/lib/types";
import { CountUp, CountUpHours } from "./CountUp";
import { Reveal, Stagger, StaggerItem } from "./Reveal";

function StatBlock({
  value,
  label,
  hint,
}: {
  value: React.ReactNode;
  label: string;
  hint?: string;
}) {
  return (
    <StaggerItem className="flex flex-col gap-1 md:gap-2 border-t border-line py-6 md:py-10">
      <div className="eyebrow">{label}</div>
      <div className="display-lg text-[clamp(3rem,7vw,6rem)]">{value}</div>
      {hint && <div className="text-sm text-paper-muted">{hint}</div>}
    </StaggerItem>
  );
}

type Props = {
  stats: YearStatsType;
  id?: string;
  eyebrow?: string;
  title?: React.ReactNode;
};

export function YearStats({ stats, id, eyebrow, title }: Props) {
  return (
    <section id={id ?? "overview"} className="px-6 md:px-16 py-20 md:py-28">
      <div className="max-w-7xl mx-auto">
        <Reveal direction="up" className="mb-14 max-w-2xl">
          <div className="eyebrow mb-3">
            {eyebrow ?? "§ The years, by the numbers"}
          </div>
          <h2 className="display-lg text-[clamp(2rem,4.5vw,4rem)]">
            {title ?? (
              <>
                A life spent in the
                <span className="italic text-gold"> dark</span>.
              </>
            )}
          </h2>
        </Reveal>
        <Stagger
          className="grid grid-cols-2 md:grid-cols-4 gap-x-10"
          stagger={0.1}
        >
          <StatBlock
            value={<CountUp to={stats.count} />}
            label="Films logged"
            hint={`${stats.uniqueFilms} unique · ${stats.rewatches} rewatches`}
          />
          <StatBlock
            value={<CountUpHours minutes={stats.totalRuntimeMin} />}
            label="Time in cinema"
            hint={`${Math.round(stats.totalRuntimeMin / 60)} hours of runtime`}
          />
          <StatBlock
            value={<CountUp to={stats.avgRating} decimals={2} />}
            label="Average rating"
            hint={`${stats.fiveStars.length} five-star films`}
          />
          <StatBlock
            value={<CountUp to={stats.reviews} />}
            label="Reviews written"
            hint={
              stats.count > 0
                ? `${Math.round((stats.reviews / stats.count) * 100)}% of entries`
                : ""
            }
          />
        </Stagger>
      </div>
    </section>
  );
}
