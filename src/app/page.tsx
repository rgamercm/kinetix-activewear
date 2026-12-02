import { getCategories, getProductsCatalog } from "@/lib/domain";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProductsCatalog(),
  ]);

  return <HomeClient initialProducts={products} categories={categories} />;
}
