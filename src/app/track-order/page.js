import { TrackOrderView } from "../../components/track-order-view";

export const metadata = {
  title: "Track Order",
  description: "Check real-time fulfillment progress, delivery estimates, and order details by order number.",
};

export default async function Page({ searchParams }) {
  const params = await searchParams;
  const order = typeof params?.order === "string" ? params.order : "";
  return <TrackOrderView initialOrderNumber={order} />;
}
