import type { Metadata } from "next";
import { pageMetadata, breadcrumbSchema } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import { EnvelopeSimple, Phone, MapPin, InstagramLogo, LinkedinLogo } from "@phosphor-icons/react/dist/ssr";
import Reveal from "@/components/animation/Reveal";
import PageHero from "@/components/ui/PageHero";
import ContactForm from "@/components/forms/ContactForm";
import { siteConfig } from "@/data/site";
import { cacheBustedSrc } from "@/lib/cacheBust";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us for Quotes & Samples",
  description:
    "Talk to Be Happy Packaging about a quote, samples or design project. Email hello@behappypackaging.com or call +1 (672) 273-0521 — we reply within one business day.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
      <PageHero
        eyebrow="Contact"
        title="Let's talk packaging."
        subtitle="Questions about a quote, a sample, or a design project? Send us a message and we'll get back to you."
        heroImage={cacheBustedSrc("/images/hero/contact-hero.jpg")}
      />

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[380px_1fr]">
          <Reveal className="space-y-8">
            <div>
              <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-yellow-dim">Get in Touch</p>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <EnvelopeSimple size={20} className="mt-0.5 shrink-0 text-ink" />
                  <div>
                    <p className="text-sm font-semibold text-ink">Email</p>
                    <p className="text-sm text-stone">{siteConfig.contact.email}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Phone size={20} className="mt-0.5 shrink-0 text-ink" />
                  <div>
                    <p className="text-sm font-semibold text-ink">Phone</p>
                    <a
                      href={`tel:${siteConfig.contact.phone.replace(/[^\d+]/g, "")}`}
                      className="text-sm text-stone transition-colors hover:text-ink"
                    >
                      {siteConfig.contact.phone}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin size={20} className="mt-0.5 shrink-0 text-ink" />
                  <div>
                    <p className="text-sm font-semibold text-ink">Address</p>
                    <p className="text-sm text-stone">{siteConfig.contact.address}</p>
                  </div>
                </li>
              </ul>
              <div className="mt-6 flex items-center gap-3">
                <a
                  href={siteConfig.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Be Happy Packaging on Instagram"
                  className="rounded-full border border-ink/15 p-2 text-ink transition-colors hover:border-yellow-dim hover:text-yellow-dim"
                >
                  <InstagramLogo size={20} aria-hidden="true" />
                </a>
                <a
                  href={siteConfig.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Be Happy Packaging on LinkedIn"
                  className="rounded-full border border-ink/15 p-2 text-ink transition-colors hover:border-yellow-dim hover:text-yellow-dim"
                >
                  <LinkedinLogo size={20} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl">
              <iframe
                title="Map showing our office location"
                src={`https://www.google.com/maps?q=${encodeURIComponent(siteConfig.contact.address)}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="aspect-[4/3] w-full border-0"
              />
            </div>
          </Reveal>

          <Reveal delay={0.05}>
            <ContactForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}
