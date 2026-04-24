import { getSiteData } from "@/lib/site";
import { Hero } from "@/components/Hero";
import { YearStats } from "@/components/YearStats";
import { RankedList } from "@/components/RankedList";
import { MonthNav } from "@/components/MonthNav";
import { Superlatives } from "@/components/Superlatives";
import { YearChapter } from "@/components/YearChapter";
import { BackdropStrip } from "@/components/BackdropStrip";
import { Footer } from "@/components/Footer";
import {
  pickBackdrop,
  pickBackdrops,
  pickOwnBackdrop,
  listItemToPick,
} from "@/lib/picks";
import type { BackdropPick } from "@/lib/picks";

type Picks = { hero: BackdropPick | null; ambient: BackdropPick | null };

export default function Home() {
  const data = getSiteData();

  const firstYear = data.years[0].year;
  const lastYear = data.years[data.years.length - 1].year;
  const yearRange =
    firstYear === lastYear ? `${firstYear}` : `${firstYear} — ${lastYear}`;

  const usedPaths = new Set<string>();

  // 1. Reserve the #1 film's backdrops for each ranked list's big hero card.
  // These visuals anchor the page so they claim backdrops first.
  const favHeroBackdrop = pickOwnBackdrop(data.favouriteList[0], usedPaths);
  const yearTopHeroBackdrops: Record<number, string | null> = {};
  for (const y of data.years) {
    yearTopHeroBackdrops[y.year] = pickOwnBackdrop(y.topList[0], usedPaths);
  }

  // 2. Monthly favourite heroPicks — each month's standout comes from the curated list.
  const monthHeroPicks: Record<string, BackdropPick | null> = {};
  for (const y of data.years) {
    for (const m of y.months) {
      const fav = data.monthlyFavourite[m.key];
      monthHeroPicks[m.key] = listItemToPick(fav, usedPaths);
    }
  }

  // 3. Ambient/fill picks from favourites and year lists.
  const candidatesFromLists = (items: (typeof data.favouriteList)) =>
    items
      .map((i) => i.entry)
      .filter((e): e is NonNullable<typeof e> => !!e);

  const favCandidates = candidatesFromLists(data.favouriteList);
  const allTimeAmbient = pickBackdrop(
    [...favCandidates, ...data.allTime.fiveStars, ...data.allTime.fourHalfPlus],
    usedPaths,
  );

  // 4. Hero carousel: cycle through curated favourites + more, multiple backdrops each.
  const heroPool = pickBackdrops(
    [
      ...favCandidates,
      ...data.allTime.fiveStars,
      ...data.allTime.fourHalfPlus,
    ],
    42,
    usedPaths,
    3,
  );

  // 5. All-time backdrop strip
  const allTimeStrip = pickBackdrops(
    [
      ...favCandidates,
      ...data.allTime.fiveStars,
      ...data.allTime.fourHalfPlus,
    ],
    16,
    usedPaths,
    2,
  );

  // 6. Per-year picks
  const yearPicks = data.years.map((bucket) => {
    const topCandidates = candidatesFromLists(bucket.topList);
    const yearAmbient = pickBackdrop(
      [...topCandidates, ...bucket.stats.fiveStars, ...bucket.stats.fourHalfPlus],
      usedPaths,
    );

    const stripPicks = pickBackdrops(
      [...topCandidates, ...bucket.stats.fiveStars, ...bucket.stats.fourHalfPlus],
      12,
      usedPaths,
      2,
    );

    // Monthly ambient picks (hero comes from monthlyFavourite).
    const monthPicks: Record<string, Picks> = {};
    for (const m of bucket.months) {
      const heroPick = monthHeroPicks[m.key];
      const monthPool = [
        ...m.stats.highestRated,
        ...m.stats.fiveStars,
        ...m.films,
      ];
      const ambient = pickBackdrop(monthPool, usedPaths);
      monthPicks[m.key] = {
        hero:
          heroPick ?? pickBackdrop(monthPool, usedPaths),
        ambient,
      };
    }
    return {
      bucket,
      topListAmbient: yearAmbient,
      topListHeroBackdrop: yearTopHeroBackdrops[bucket.year],
      stripPicks,
      monthPicks,
    };
  });

  return (
    <>
      <MonthNav years={data.years} />
      <Hero
        picks={heroPool}
        profileName={data.profile.name}
        yearRange={yearRange}
        totalFilms={data.allTime.count}
        totalHours={data.allTime.totalRuntimeMin / 60}
      />

      <YearStats
        stats={data.allTime}
        eyebrow="§ Across every year"
        title={
          <>
            {data.years.length > 1 ? (
              <>
                Two years in the
                <span className="italic text-gold"> dark</span>.
              </>
            ) : (
              <>
                A year in the
                <span className="italic text-gold"> dark</span>.
              </>
            )}
          </>
        }
      />

      {data.favouriteList.length > 0 && (
        <RankedList
          items={data.favouriteList}
          heroBackdropPath={favHeroBackdrop}
          ambient={allTimeAmbient}
          eyebrow="§ The ranked canon"
          title={
            <>
              Top <span className="italic text-gold">{data.favouriteList.length}</span>{" "}
              of all time.
            </>
          }
          subtitle="My actual favourites list — reshuffled on rewatch, but these are the ones."
        />
      )}

      {allTimeStrip.length > 0 && (
        <BackdropStrip
          picks={allTimeStrip}
          eyebrow="§ The cinematic reel"
          title={
            <>
              The imagery you
              <span className="italic text-gold"> couldn&rsquo;t look away from</span>.
            </>
          }
          subtitle="A drifting filmstrip of your most-loved shots."
        />
      )}

      {yearPicks.map(
        ({
          bucket,
          topListAmbient,
          topListHeroBackdrop,
          monthPicks,
          stripPicks,
        }) => (
          <YearChapter
            key={bucket.year}
            bucket={bucket}
            topListHeroBackdrop={topListHeroBackdrop}
            topListAmbient={topListAmbient}
            monthPicks={monthPicks}
            stripPicks={stripPicks}
          />
        ),
      )}

      <Superlatives stats={data.allTime} />
      <Footer data={data} />
    </>
  );
}
