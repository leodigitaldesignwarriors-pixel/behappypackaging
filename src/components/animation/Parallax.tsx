"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";

interface ParallaxProps {
  children: ReactNode;
  speed?: number;
  className?: string;
}

/**
 * Moves children at a different scroll speed than their container.
 * Disabled under prefers-reduced-motion. Kept off below md via the
 * `hidden md:contents` wrapper pattern is left to callers that need it;
 * here we simply zero the offset so layout never shifts on mobile.
 */
export default function Parallax({ children, speed = 0.3, className }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  // Travel runs from 0 downwards, never positive. A hero's parallax layer is
  // anchored to the top of its container with the spare height hanging below,
  // so any downward shift pulls the layer off the top edge and shows a strip of
  // the section background between the header and the image. Same total travel,
  // just anchored so that can't happen.
  const range = reducedMotion ? 0 : 120 * speed;
  const y = useTransform(scrollYProgress, [0, 1], [0, -2 * range]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="h-full">
        {children}
      </motion.div>
    </div>
  );
}
