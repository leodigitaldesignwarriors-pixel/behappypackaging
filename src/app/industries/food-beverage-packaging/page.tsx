import type { Metadata } from "next";
import IndustryLandingPage from "@/components/industries/IndustryLandingPage";
import { foodBeverage } from "@/data/industries";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: foodBeverage.title,
  description: foodBeverage.description,
  path: foodBeverage.path,
});

export default function FoodBeveragePackagingPage() {
  return <IndustryLandingPage industry={foodBeverage} />;
}
