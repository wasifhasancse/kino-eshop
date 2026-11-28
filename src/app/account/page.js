import { AccountView } from "../../components/account-view";

export const metadata = {
  title: "My Profile",
  description: "Manage your KINO profile, delivery addresses, purchased orders, and reviews.",
};

export default async function Page({ searchParams }) {
  const params = await searchParams;
  const tab = typeof params?.tab === "string" ? params.tab : "overview";
  return <AccountView initialTab={tab} />;
}
