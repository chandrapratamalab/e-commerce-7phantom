import type { Metadata } from "next";
import { CategoryGrid } from "@/components/store/category-grid";
import { FaqPreview } from "@/components/store/faq-preview";
import { FeaturedProducts } from "@/components/store/featured-products";
import { FeeComparison } from "@/components/store/fee-comparison";
import { Hero } from "@/components/store/hero";
import { HowItWorks } from "@/components/store/how-it-works";
import { TrustStrip } from "@/components/store/trust-strip";
import {
  getCategories,
  getFeaturedProducts,
  getFeeConfig,
} from "@/lib/data";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Game Keys, Currency & Boosting",
  description: BRAND.description,
  alternates: { canonical: "/" },
};

export default async function LandingPage() {
  const [categories, products, fees] = await Promise.all([
    getCategories(),
    getFeaturedProducts(),
    getFeeConfig(),
  ]);

  return (
    <>
      <Hero fees={fees} />
      <TrustStrip />
      <CategoryGrid categories={categories} />
      <FeaturedProducts products={products} />
      <FeeComparison fees={fees} />
      <HowItWorks />
      <FaqPreview />
    </>
  );
}
