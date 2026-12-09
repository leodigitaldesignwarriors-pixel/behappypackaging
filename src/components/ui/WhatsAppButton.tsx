import { WhatsappLogo } from "@phosphor-icons/react/dist/ssr";
import { siteConfig } from "@/data/site";

interface WhatsAppButtonProps {
  message?: string;
  className?: string;
}

const DEFAULT_MESSAGE =
  "Hi! I'd like to talk about custom packaging for my brand.";

/**
 * Floating WhatsApp button. Sits bottom-left so it never collides with the
 * live chat widget, which Tawk anchors bottom-right.
 *
 * It renders nothing until a real number is set in data/site.ts. A button
 * wired to a placeholder number is worse than no button: every tap opens an
 * empty WhatsApp thread to a stranger.
 */
export default function WhatsAppButton({ message, className }: WhatsAppButtonProps) {
  const number = siteConfig.contact.whatsapp.replace(/\D/g, "");
  if (!number) return null;

  const text = `?text=${encodeURIComponent(message || DEFAULT_MESSAGE)}`;

  return (
    <a
      href={`https://wa.me/${number}${text}`}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor="Chat"
      aria-label="Chat with us on WhatsApp"
      className={`group fixed bottom-6 left-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105 ${className || ""}`}
    >
      <WhatsappLogo size={28} weight="fill" />
      <span className="pointer-events-none absolute left-full ml-3 hidden whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-sm font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 md:block">
        Chat on WhatsApp
      </span>
    </a>
  );
}
