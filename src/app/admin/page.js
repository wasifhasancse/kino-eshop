import { AdminView } from "../../components/admin-view";

export const metadata = {
  title: "Admin Dashboard",
  description: "Manage products, categories, brands, orders, users, coupons, reviews, and store settings.",
};

export default function Page() {
  return <AdminView />;
}
