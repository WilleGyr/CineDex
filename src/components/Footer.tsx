import type { SiteData } from "@/lib/types";

export function Footer({ data }: { data: SiteData }) {
  const firstYear = data.years[0].year;
  const lastYear = data.years[data.years.length - 1].year;
  const totalMonths = data.years.reduce((a, y) => a + y.months.length, 0);

  return (
    <footer className="px-6 md:px-16 py-20 border-t border-line">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-16">
        <div>
          <div className="font-mono text-xs tracking-[0.3em] text-paper-muted mb-3">
            CINEDEX
          </div>
          <p className="font-display text-2xl leading-tight">
            A cinematic retrospective for{" "}
            <span className="italic text-gold">{data.profile.name}</span>.
          </p>
        </div>
        <div>
          <div className="eyebrow mb-3">Sources</div>
          <ul className="space-y-2 text-sm text-paper-muted">
            <li>
              <a
                href={`https://letterboxd.com/${data.profile.username}/`}
                target="_blank"
                rel="noreferrer"
                className="hover:text-gold transition-colors"
              >
                Letterboxd — @{data.profile.username}
              </a>
            </li>
            <li>
              <a
                href="https://www.themoviedb.org/"
                target="_blank"
                rel="noreferrer"
                className="hover:text-gold transition-colors"
              >
                The Movie Database — imagery & metadata
              </a>
            </li>
          </ul>
        </div>
        <div>
          <div className="eyebrow mb-3">Span</div>
          <div className="font-mono text-sm text-paper-muted space-y-1">
            <div>
              {firstYear === lastYear
                ? `${firstYear}`
                : `${firstYear} — ${lastYear}`}{" "}
              · {totalMonths} months
            </div>
            <div>{data.allTime.count} films logged</div>
            <div>{data.allTime.uniqueFilms} unique</div>
            <div>
              Built{" "}
              {new Date().toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-line flex items-center justify-between text-xs text-paper-dim font-mono tracking-wider">
        <span>© {data.profile.name}</span>
        <span>FIN.</span>
      </div>
    </footer>
  );
}
