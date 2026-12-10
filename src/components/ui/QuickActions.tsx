"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { siteConfig } from "@/data/site";

/**
 * The three quick actions that sit above the live chat launcher.
 *
 * Tawk's widget has no visitor-facing reply buttons, so these are ours: real
 * controls on the site, wired to the chat, WhatsApp and the quote page.
 *
 * They hide while the chat panel is open, because Tawk anchors that panel to
 * the same corner and the pills would sit on top of the conversation.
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

export default function QuickActions() {
  const router = useRouter();
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    const api: TawkApi = (window.Tawk_API = window.Tawk_API || {});
    const previousMaximized = api.onChatMaximized;
    const previousMinimized = api.onChatMinimized;

    api.onChatMaximized = () => {
      previousMaximized?.();
      setChatOpen(true);
    };
    api.onChatMinimized = () => {
      previousMinimized?.();
      setChatOpen(false);
    };

    // Tawk restores a previously-open panel without firing onChatMaximized, so
    // poll as a safety net: without it the pills sit behind the chat window on
    // a return visit.
    const sync = () => {
      if (typeof api.isChatMaximized === "function") setChatOpen(api.isChatMaximized());
    };
    sync();
    const timer = window.setInterval(sync, 500);

    return () => {
      window.clearInterval(timer);
      api.onChatMaximized = previousMaximized;
      api.onChatMinimized = previousMinimized;
    };
  }, []);

  // Falls back to the contact page when the chat script hasn't loaded — the
  // visitor may not have accepted cookies, and a dead button is worse than a
  // slower route to the same place.
  const openChat = () => {
    if (typeof window.Tawk_API?.maximize === "function") {
      window.Tawk_API.maximize();
    } else {
      router.push("/contact");
    }
  };

  if (chatOpen) return null;

  const number = siteConfig.contact.whatsapp.replace(/\D/g, "");
  const pill =
    "rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium text-ink shadow-md transition hover:-translate-y-0.5 hover:shadow-lg";

  return (
    <div className="fixed bottom-24 right-5 z-40 flex max-w-[calc(100vw-2.5rem)] flex-wrap justify-end gap-2">
      <button type="button" onClick={openChat} data-cursor="Chat" className={pill}>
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
      <Link href="/get-a-quote" data-cursor="Quote" className={pill}>
        Quote
      </Link>
    </div>
  );
}
