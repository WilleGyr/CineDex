"use client";

import { useEffect, useState } from "react";
import type { YearBucket } from "@/lib/types";

const SHORT = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
];

export function MonthNav({ years }: { years: YearBucket[] }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActiveId(e.target.id);
        }
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    for (const y of years) {
      for (const m of y.months) {
        const el = document.getElementById(m.key);
        if (el) observer.observe(el);
      }
    }
    const onScroll = () =>
      setVisible(window.scrollY > window.innerHeight * 0.9);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [years]);

  return (
    <nav
      className={`fixed top-1/2 right-5 -translate-y-1/2 z-30 hidden md:flex flex-col gap-0.5 transition-opacity duration-500 ${
        visible ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
      aria-label="Month navigation"
    >
      {years.map((y) => (
        <div key={y.year}>
          <a
            href={`#year-${y.year}`}
            className="group flex items-center gap-3 justify-end mt-3 first:mt-0"
          >
            <span className="font-mono text-[10px] tracking-widest text-paper-muted group-hover:text-paper transition-colors">
              {y.year}
            </span>
            <span className="block h-px w-12 bg-line-strong" />
          </a>
          {y.months.map((m) => {
            const isActive = activeId === m.key;
            return (
              <a
                key={m.key}
                href={`#${m.key}`}
                className="group flex items-center gap-3 justify-end"
              >
                <span
                  className={`font-mono text-[10px] tracking-widest transition-all duration-300 ${
                    isActive
                      ? "text-gold"
                      : "text-paper-dim opacity-0 group-hover:opacity-100"
                  }`}
                >
                  {SHORT[m.month - 1]}
                </span>
                <span
                  className={`block h-px transition-all duration-300 ${
                    isActive
                      ? "w-8 bg-gold"
                      : "w-4 bg-paper-dim group-hover:bg-paper group-hover:w-6"
                  }`}
                />
              </a>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
