import { LoginView } from "../../components/login-view";

export const metadata = {
  title: "Sign In",
  description: "Sign in to your KINO customer profile or admin dashboard using demo credentials.",
};

export default async function Page({ searchParams }) {
  const params = await searchParams;
  const nextPath = typeof params?.next === "string" ? params.next : "";
  return <LoginView nextPath={nextPath} />;
}
