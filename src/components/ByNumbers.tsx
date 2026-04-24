"use client";

import type { YearStats } from "@/lib/types";
import { motion } from "framer-motion";
import { Reveal } from "./Reveal";

function Panel({
  title,
  items,
  unit,
}: {
  title: string;
  items: [string, number][];
  unit: string;
}) {
  const max = items[0]?.[1] ?? 1;
  return (
    <div className="relative border-t border-line pt-8">
      <div className="eyebrow mb-6">§ {title}</div>
      <ul className="space-y-4">
        {items.map(([label, count], idx) => (
          <motion.li
            key={label}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.6,
              delay: idx * 0.08,
              ease: [0.2, 0.7, 0.1, 1],
            }}
            className="group"
          >
            <div className="flex items-baseline justify-between gap-4 mb-2">
              <div className="flex items-baseline gap-3 min-w-0">
                <span className="font-mono text-xs text-paper-dim w-5">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="font-display text-xl md:text-2xl truncate group-hover:text-gold transition-colors">
                  {label}
                </span>
              </div>
              <span className="font-mono text-xs text-paper-muted whitespace-nowrap">
                {count} {unit}
              </span>
            </div>
            <div className="h-px bg-line overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${(count / max) * 100}%` }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 1.2,
                  delay: idx * 0.08 + 0.2,
                  ease: [0.2, 0.7, 0.1, 1],
                }}
                className="h-full bg-gold"
              />
            </div>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

export function ByNumbers({ stats }: { stats: YearStats }) {
  return (
    <section className="px-6 md:px-16 py-24 md:py-32 bg-ink-raised/30">
      <div className="max-w-7xl mx-auto">
        <Reveal className="mb-16 max-w-2xl">
          <div className="eyebrow mb-3">§ Taste, indexed</div>
          <h2 className="display-lg text-[clamp(2rem,4.5vw,4rem)]">
            What the year
            <span className="italic text-gold"> says about you</span>.
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-16">
          <Panel title="Top Genres" items={stats.topGenres} unit="films" />
          <Panel
            title="Top Directors"
            items={stats.topDirectors}
            unit="films"
          />
          <Panel title="By Decade" items={stats.topDecades} unit="films" />
        </div>
      </div>
    </section>
  );
}
