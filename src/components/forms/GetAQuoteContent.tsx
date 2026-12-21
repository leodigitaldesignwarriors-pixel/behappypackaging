"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Reveal from "@/components/animation/Reveal";
import QuoteForm from "@/components/forms/QuoteForm";

type QuoteType = "manufacturing" | "design" | "sample";

/**
 * Interactive quote form only. The page heading/intro live in the server
 * page component so they are present in the initial HTML for crawlers;
 * this part sits behind Suspense because it reads search params.
 */
function GetAQuoteInner() {
  const searchParams = useSearchParams();
  const product = searchParams.get("product") || "";
  const typeParam = searchParams.get("type");
  const initialType: QuoteType =
    typeParam === "sample" || typeParam === "design" ? typeParam : "manufacturing";

  return (
    <Reveal>
      <QuoteForm initialProduct={product} initialType={initialType} />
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
