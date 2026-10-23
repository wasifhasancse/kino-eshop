import { ShopView } from "../../components/shop-view";

export const metadata = {
  title: "Shop Catalog",
};

export default async function Page({ searchParams }) {
  const params = await searchParams;
  return (
    <ShopView
      initialQuery={typeof params?.q === "string" ? params.q : ""}
      initialCategory={typeof params?.category === "string" ? params.category : ""}
      initialView={typeof params?.view === "string" ? params.view : "all"}
    />
  );
}
