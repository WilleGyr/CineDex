"use client";

import { animate } from "framer-motion";
import { useEffect, useRef, useState } from "react";

type Props = {
  to: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  className?: string;
};

function useObservedAnimate(
  finalValue: number,
  duration: number,
  onUpdate: (v: number) => void,
) {
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const start = () => {
      if (started.current) return;
      started.current = true;
      animate(0, finalValue, {
        duration,
        ease: [0.2, 0.7, 0.1, 1],
        onUpdate,
      });
    };

    // Fire immediately if already in viewport OR on intersection
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      start();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) start();
      },
      { threshold: 0.01 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [finalValue, duration, onUpdate]);

  return ref;
}

export function CountUp({
  to,
  decimals = 0,
  suffix = "",
  prefix = "",
  duration = 1.6,
  className,
}: Props) {
  const format = (v: number) => {
    const factor = Math.pow(10, decimals);
    const rounded = Math.round(v * factor) / factor;
    return `${prefix}${rounded.toFixed(decimals)}${suffix}`;
  };

  const [text, setText] = useState(format(0));
  const ref = useObservedAnimate(to, duration, (v) => setText(format(v)));

  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  );
}

export function CountUpHours({
  minutes,
  className,
}: {
  minutes: number;
  className?: string;
}) {
  const format = (v: number) => {
    const h = Math.floor(v / 60);
    const m = Math.floor(v) % 60;
    if (h === 0) return `${m}m`;
    return `${h}h ${String(m).padStart(2, "0")}m`;
  };

  const [text, setText] = useState(format(0));
  const ref = useObservedAnimate(minutes, 1.8, (v) => setText(format(v)));

  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  );
}
