"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Reveal from "@/components/animation/Reveal";
import QuoteForm from "@/components/forms/QuoteForm";
import { boxStyles } from "@/data/boxStyles";

type QuoteType = "manufacturing" | "design" | "sample";

/**
 * Interactive quote form only. The page heading/intro live in the server
 * page component so they are present in the initial HTML for crawlers;
 * this part sits behind Suspense because it reads search params.
 */
function GetAQuoteInner() {
  const searchParams = useSearchParams();
  const product = searchParams.get("product") || "";
  // Only names from our own list are filled in, never text from the address.
  const style = boxStyles.find((s) => s.slug === searchParams.get("style"));
  const typeParam = searchParams.get("type");
  const initialType: QuoteType =
    typeParam === "sample" || typeParam === "design" ? typeParam : "manufacturing";

  return (
    <Reveal>
      <QuoteForm
        initialProduct={product}
        initialType={initialType}
        initialDetails={style ? `Box style: ${style.name}\nSize (L x W x H): ` : ""}
      />
    </Reveal>
  );
}

export default function GetAQuoteContent() {
  return (
    <Suspense fallback={null}>
      <GetAQuoteInner />
    </Suspense>
  );
}
