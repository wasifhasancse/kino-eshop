import { notFound } from "next/navigation";
import { DetailView } from "../../components/detail-view";
import { PRODUCTS, getProductById } from "../../lib/catalog";

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const product = params?.id ? getProductById(params.id) : PRODUCTS[0];
  return {
    title: product ? product.name : "Product Details",
    description: product?.shortDescription,
  };
}

export default async function Page({ searchParams }) {
  const params = await searchParams;
  const product = params?.id ? getProductById(params.id) : PRODUCTS[0];
  if (!product) notFound();
  return <DetailView product={product} />;
}
