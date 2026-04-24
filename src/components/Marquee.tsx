import type { DiaryEntry } from "@/lib/types";

export function Marquee({ entries }: { entries: DiaryEntry[] }) {
  const names = entries.map((e) => e.name);
  const doubled = [...names, ...names];

  return (
    <div className="relative py-8 md:py-10 border-y border-line overflow-hidden bg-ink-raised/30">
      <div className="marquee-track flex whitespace-nowrap gap-10 will-change-transform">
        {doubled.map((name, idx) => (
          <span
            key={`${name}-${idx}`}
            className="font-display text-2xl md:text-4xl text-paper-dim"
          >
            {name} <span className="text-gold mx-3">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
