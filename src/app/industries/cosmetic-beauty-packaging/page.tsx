import type { Metadata } from "next";
import IndustryLandingPage from "@/components/industries/IndustryLandingPage";
import { cosmeticBeauty } from "@/data/industries";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: cosmeticBeauty.title,
  description: cosmeticBeauty.description,
  path: cosmeticBeauty.path,
});

export default function CosmeticBeautyPackagingPage() {
  return <IndustryLandingPage industry={cosmeticBeauty} />;
}
