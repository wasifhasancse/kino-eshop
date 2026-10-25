import { notFound } from "next/navigation";
import { DetailView } from "../../../components/detail-view";
import { PRODUCTS, getProductById } from "../../../lib/catalog";

export const dynamicParams = false;

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ id: String(product.id) }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = getProductById(id);
  return {
    title: product ? product.name : "Product Not Found",
    description: product?.shortDescription,
  };
}

export default async function Page({ params }) {
  const { id } = await params;
  const product = getProductById(id);
  if (!product) notFound();
  return <DetailView product={product} />;
}
