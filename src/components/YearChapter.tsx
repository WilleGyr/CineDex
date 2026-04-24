import type { YearBucket } from "@/lib/types";
import type { BackdropPick } from "@/lib/picks";
import { YearStats } from "./YearStats";
import { RankedList } from "./RankedList";
import { MonthSection } from "./MonthSection";
import { ByNumbers } from "./ByNumbers";
import { Marquee } from "./Marquee";
import { BackdropStrip } from "./BackdropStrip";
import { Reveal } from "./Reveal";

type Picks = {
  hero: BackdropPick | null;
  ambient: BackdropPick | null;
};

type Props = {
  bucket: YearBucket;
  topListHeroBackdrop: string | null;
  topListAmbient: BackdropPick | null;
  monthPicks: Record<string, Picks>;
  stripPicks: BackdropPick[];
};

export function YearChapter({
  bucket,
  topListHeroBackdrop,
  topListAmbient,
  monthPicks,
  stripPicks,
}: Props) {
  const { year, stats, months, topList } = bucket;
  const fiveStars = stats.fiveStars.slice(0, 20);
  const partial = months.length < 12;

  return (
    <section id={`year-${year}`} className="relative scroll-mt-24">
      <div className="relative px-6 md:px-16 pt-32 md:pt-40 pb-12 md:pb-16 border-t border-line-strong">
        <div className="max-w-7xl mx-auto">
          <Reveal direction="up">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
              <div>
                <div className="eyebrow mb-3">Chapter · {year}</div>
                <h2 className="display-xl text-[clamp(5rem,18vw,18rem)] leading-none">
                  {year}
                </h2>
              </div>
              <div className="md:pb-6 md:text-right max-w-md">
                <div className="font-mono text-xs tracking-widest text-paper-dim mb-2">
                  {partial
                    ? `${months.length} months · in progress`
                    : "A full year"}
                </div>
                <div className="text-paper-muted text-sm md:text-base">
                  {stats.count} films · {stats.fiveStars.length} five-star ·{" "}
                  {stats.reviews} reviews ·{" "}
                  {Math.round(stats.totalRuntimeMin / 60)}h
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      <YearStats
        stats={stats}
        id={`year-${year}-stats`}
        eyebrow={`§ ${year}, by the numbers`}
        title={
          <>
            The year at a<span className="italic text-gold"> glance</span>.
          </>
        }
      />

      {topList.length > 0 && (
        <RankedList
          items={topList}
          heroBackdropPath={topListHeroBackdrop}
          ambient={topListAmbient}
          eyebrow={`§ Best ${year} watches`}
          title={
            <>
              {year}, <span className="italic text-gold">ranked</span>.
            </>
          }
          subtitle={`Top ${topList.length} first-watches of ${year}, in order.`}
        />
      )}

      {stripPicks.length > 0 && (
        <BackdropStrip
          picks={stripPicks}
          eyebrow={`§ ${year} in frames`}
          title={
            <>
              Stills from a{" "}
              <span className="italic text-gold">year of film</span>.
            </>
          }
          subtitle="A slow pan across the imagery that stuck."
        />
      )}

      {fiveStars.length > 3 && <Marquee entries={fiveStars} />}

      <ByNumbers stats={stats} />

      <div className="relative">
        <div className="px-6 md:px-16 pt-24 pb-6 max-w-7xl mx-auto">
          <Reveal>
            <div className="eyebrow mb-3">§ {year} in motion</div>
            <h2 className="display-lg text-[clamp(2.25rem,5.5vw,4.5rem)]">
              Month by
              <span className="italic text-gold"> month</span>.
            </h2>
          </Reveal>
        </div>
        {months.map((m) => {
          const picks = monthPicks[m.key] ?? { hero: null, ambient: null };
          return (
            <MonthSection
              key={m.key}
              month={m}
              heroPick={picks.hero}
              ambientPick={picks.ambient}
            />
          );
        })}
      </div>
    </section>
  );
}
