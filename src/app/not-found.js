import Link from "next/link";
import { IconSearch } from "../components/icons";

export default function NotFound() {
  return (
    <div className="container" style={{ padding: "72px 24px 88px" }}>
      <div className="empty-state" style={{ maxWidth: 560, margin: "0 auto" }}>
        <div className="empty-state-icon">
          <IconSearch size={24} />
        </div>
        <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--ink-muted)", marginBottom: 8 }}>
          Error 404
        </p>
        <h3>We couldn&apos;t find that page</h3>
        <p>The page or product you requested may have moved or is no longer available.</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/" className="btn btn-primary">
            Back to Home
          </Link>
          <Link href="/shop" className="btn btn-outline">
            Browse Catalog
          </Link>
        </div>
      </div>
    </div>
  );
}
