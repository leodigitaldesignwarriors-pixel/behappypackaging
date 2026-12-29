import type { Metadata } from "next";
import IndustryLandingPage from "@/components/industries/IndustryLandingPage";
import { candle } from "@/data/industries";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: candle.title,
  description: candle.description,
  path: candle.path,
});

export default function CandlePackagingPage() {
  return <IndustryLandingPage industry={candle} />;
}
