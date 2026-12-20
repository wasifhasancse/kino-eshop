import "./globals.css";
import { Footer } from "../components/footer";
import { Header } from "../components/header";
import { StoreProvider } from "../components/storefront-context";
import { BackToTop, ToastStack } from "../components/ui";

export const metadata = {
  title: {
    default: "KINO — Curated Modern Essentials",
    template: "%s | KINO",
  },
  description:
    "Discover thoughtfully curated cameras, apparel, home lighting, footwear, and daily skincare at KINO.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <StoreProvider>
          <div className="page-shell">
            <Header />
            <main className="page-main">{children}</main>
            <Footer />
          </div>
          <BackToTop />
          <ToastStack />
        </StoreProvider>
      </body>
    </html>
  );
}
