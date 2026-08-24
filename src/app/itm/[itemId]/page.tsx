import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ItemPage } from "@/components/ItemPage";
import { PagerControls } from "@/components/PagerControls";
import { getProductByItemNumber, products } from "@/data/products";

type Params = { params: Promise<{ itemId: string }> };

export function generateStaticParams() {
  return products.map((product) => ({ itemId: product.itemNumber }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { itemId } = await params;
  const product = getProductByItemNumber(itemId);
  if (!product) return { title: "Item not found | eBay" };

  const description = `${product.condition} · US $${product.price.toFixed(2)} · ${product.highlights[0]}`;

  return {
    title: `${product.title} | eBay`,
    description,
    openGraph: {
      title: product.title,
      description,
      images: [product.images[0]],
      type: "website",
    },
  };
}

export default async function ItemRoute({ params }: Params) {
  const { itemId } = await params;
  const product = getProductByItemNumber(itemId);
  if (!product) notFound();

  return (
    <>
      {/* keyed so the enter animation replays on every client-side navigation */}
      <div key={product.itemNumber} className="page-enter">
        <ItemPage product={product} />
      </div>
      <PagerControls itemId={product.itemNumber} />
    </>
  );
}
