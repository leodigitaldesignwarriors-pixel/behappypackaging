import type { Metadata } from "next";
import IndustryLandingPage from "@/components/industries/IndustryLandingPage";
import { jewelry } from "@/data/industries";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: jewelry.title,
  description: jewelry.description,
  path: jewelry.path,
});

export default function JewelryPackagingPage() {
  return <IndustryLandingPage industry={jewelry} />;
}
