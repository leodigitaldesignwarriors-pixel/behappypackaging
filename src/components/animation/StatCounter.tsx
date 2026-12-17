"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useMotionValue, useTransform } from "framer-motion";
import { useReducedMotion } from "@/lib/useReducedMotion";

interface StatCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}

/**
 * Renders the real number in the server markup, then animates 0 → `value` once the
 * element is hydrated and scrolled into view. Rendering `0` server-side (as this used
 * to) meant crawlers and AI readers saw "0+ years in business" on every page.
 */
export default function StatCounter({
  value,
  prefix = "",
  suffix = "",
  duration = 1.4,
  className,
}: StatCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.6 });
  const reducedMotion = useReducedMotion();
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => Math.round(latest).toLocaleString());

  useEffect(() => {
    if (!isInView) return;
    if (reducedMotion) {
      count.set(value);
      return;
    }
    // Only now — after hydration — is it safe to drop back to 0 and count up.
    count.set(0);
    const controls = animate(count, value, { duration, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [isInView, reducedMotion, value, duration, count]);

  useEffect(() => {
    if (!ref.current) return;
    const unsubscribe = rounded.on("change", (latest) => {
      if (ref.current) ref.current.textContent = `${prefix}${latest}${suffix}`;
    });
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rounded, prefix, suffix]);

  return (
    <span ref={ref} className={className}>
      {`${prefix}${value.toLocaleString("en-US")}${suffix}`}
    </span>
  );
}
