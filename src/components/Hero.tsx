"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import type { BackdropPick } from "@/lib/picks";
import { backdropUrl } from "@/lib/tmdb";

type Props = {
  picks: BackdropPick[];
  profileName: string;
  yearRange: string;
  totalFilms: number;
  totalHours: number;
};

export function Hero({
  picks,
  profileName,
  yearRange,
  totalFilms,
  totalHours,
}: Props) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (picks.length <= 1) return;
    const id = setInterval(() => {
      setI((prev) => (prev + 1) % picks.length);
    }, 4200);
    return () => clearInterval(id);
  }, [picks.length]);

  const current = picks[i];
  const firstName = profileName.split(" ")[0].toUpperCase();

  return (
    <section className="relative h-[100svh] w-full overflow-hidden">
      <AnimatePresence mode="sync">
        <motion.div
          key={`${current?.entry.letterboxdUri}-${current?.path}-${i}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.6, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          {current?.path && (
            <Image
              src={backdropUrl(current.path, "original")!}
              alt=""
              fill
              priority={i === 0}
              sizes="100vw"
              quality={90}
              className="object-cover kenburns"
            />
          )}
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/70" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-transparent to-ink/30" />
      <div className="noise absolute inset-0" />

      <div className="relative z-10 flex h-full flex-col justify-between px-6 py-10 md:px-16 md:py-14">
        <header className="flex items-center justify-between">
          <span className="font-mono text-xs tracking-[0.3em] text-paper-muted">
            CINEDEX
          </span>
          <span className="font-mono text-xs tracking-[0.3em] text-paper-muted">
            {yearRange}
          </span>
        </header>

        <div className="max-w-6xl">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="eyebrow mb-6"
          >
            The diary, in full — {totalFilms} entries · {Math.round(totalHours)} hours
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 1.0, ease: [0.2, 0.7, 0.1, 1] }}
            className="display-xl text-[clamp(3.5rem,11vw,11rem)]"
          >
            {firstName}&rsquo;S
            <br />
            <span className="italic text-gold">LETTERBOXD</span> YEARS
          </motion.h1>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.0, duration: 1.2 }}
            className="mt-8 max-w-xl text-paper-muted"
          >
            <p className="text-base md:text-lg leading-relaxed">
              Every film logged. Every rating given. Every review written. The
              moments that made these years — now on the screen where they
              belong.
            </p>
          </motion.div>
        </div>

        <div className="flex items-end justify-between">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${current?.entry.letterboxdUri}-${current?.path}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.5 }}
              className="max-w-sm"
            >
              <div className="eyebrow mb-1">Now Showing</div>
              <div className="font-display text-xl md:text-2xl">
                {current?.entry.name}{" "}
                <span className="text-paper-muted font-normal">
                  ({current?.entry.year})
                </span>
              </div>
            </motion.div>
          </AnimatePresence>

          <motion.a
            href="#overview"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4, duration: 1 }}
            className="font-mono text-xs tracking-[0.25em] text-paper-muted hover:text-paper transition-colors flex items-center gap-3 group"
          >
            SCROLL
            <span className="inline-block w-12 h-px bg-paper-muted group-hover:bg-paper transition-colors" />
          </motion.a>
        </div>
      </div>
    </section>
  );
}
