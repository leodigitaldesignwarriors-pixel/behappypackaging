"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { siteConfig } from "@/data/site";

/**
 * The three quick actions that sit inside the live chat card, just above the
 * message box.
 *
 * Tawk's widget has no visitor-facing reply buttons and its panel is a
 * cross-origin iframe, so these can't be injected into it. They are instead
 * positioned over the panel: we can measure the iframe from our own document
 * even though we can't reach inside it.
 */

type TawkApi = {
  maximize?: () => void;
  isChatMaximized?: () => boolean;
  onChatMaximized?: () => void;
  onChatMinimized?: () => void;
};

declare global {
  interface Window {
    Tawk_API?: TawkApi;
  }
}

const WHATSAPP_MESSAGE = "Hi! I'd like to talk about custom packaging for my brand.";

// Height of Tawk's message bar, which the buttons sit above.
const MESSAGE_BAR = 56;

type Box = { left: number; width: number; bottom: number };

/**
 * Tawk renders several iframes and regenerates their ids on every load, so the
 * panel is found by title and size: it is the largest visible "Chat widget".
 */
function findPanel(): Box | null {
  const frames = [...document.querySelectorAll<HTMLIFrameElement>('iframe[title="Chat widget"]')];
  let best: DOMRect | null = null;
  for (const frame of frames) {
    const rect = frame.getBoundingClientRect();
    if (rect.width < 200 || rect.height < 200) continue;
    if (!best || rect.width * rect.height > best.width * best.height) best = rect;
  }
  if (!best) return null;
  return {
    left: best.left,
    width: best.width,
    bottom: window.innerHeight - best.bottom + MESSAGE_BAR,
  };
}

export default function QuickActions() {
  const router = useRouter();
  const [box, setBox] = useState<Box | null>(null);

  const sync = useCallback(() => {
    const api = window.Tawk_API;
    const open = typeof api?.isChatMaximized === "function" ? api.isChatMaximized() : false;
    setBox(open ? findPanel() : null);
  }, []);

  useEffect(() => {
    const api: TawkApi = (window.Tawk_API = window.Tawk_API || {});
    const previousMaximized = api.onChatMaximized;
    const previousMinimized = api.onChatMinimized;

    api.onChatMaximized = () => {
      previousMaximized?.();
      sync();
    };
    api.onChatMinimized = () => {
      previousMinimized?.();
      sync();
    };

    // Measured off the current render rather than during it, so the first
    // measurement doesn't cascade a second render.
    const frame = window.requestAnimationFrame(sync);
    // Tawk animates the panel open and restores it on return visits without
    // firing a callback, so re-measure on a timer as well.
    const timer = window.setInterval(sync, 400);
    window.addEventListener("resize", sync);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearInterval(timer);
      window.removeEventListener("resize", sync);
      api.onChatMaximized = previousMaximized;
      api.onChatMinimized = previousMinimized;
    };
  }, [sync]);

  if (!box) return null;

  const number = siteConfig.contact.whatsapp.replace(/\D/g, "");
  const pill =
    "pointer-events-auto rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-medium text-ink shadow transition hover:-translate-y-0.5 hover:shadow-md";

  return (
    <div
      className="pointer-events-none fixed z-[2147483000] flex flex-wrap justify-center gap-1.5 px-3"
      style={{ left: box.left, width: box.width, bottom: box.bottom }}
    >
      <button
        type="button"
        onClick={() => window.Tawk_API?.maximize?.()}
        data-cursor="Chat"
        className={pill}
      >
        Talk to a human
      </button>
      {number && (
        <a
          href={`https://wa.me/${number}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="Chat"
          className={pill}
        >
          WhatsApp
        </a>
      )}
      <button
        type="button"
        onClick={() => router.push("/get-a-quote")}
        data-cursor="Quote"
        className={pill}
      >
        Quote
      </button>
    </div>
  );
}
