"use client";

import { useState } from "react";
import Link from "next/link";
import { JOURNAL_ARTICLES } from "../lib/catalog";
import { IconArrowRight } from "./icons";
import { JournalReaderModal } from "./modals";
import { useStore } from "./storefront-context";
import { Breadcrumb } from "./ui";

const TOPICS = ["All", ...new Set(JOURNAL_ARTICLES.map((article) => article.category))];

export function JournalView() {
  const { findProduct, money } = useStore();
  const [topic, setTopic] = useState("All");
  const [activeArticle, setActiveArticle] = useState(null);

  useEffect(() => {
    if (!activeArticle) return undefined;
    function onKey(event) {
      if (event.key === "Escape") setActiveArticle(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeArticle]);

  const visibleArticles = JOURNAL_ARTICLES.filter(
    (article) => topic === "All" || article.category === topic
  );

  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Journal" }]} />

      <section className="container">
        <div className="route-hero">
          <span className="hero-pill">Kino Journal</span>
          <h1>Guides, Stories &amp; Field Notes</h1>
          <p>
            Practical notes on travel photography kits, calm home workspaces, wardrobe layering, and
            simple daily care routines.
          </p>
        </div>

        <div className="filter-pills-row" role="tablist" aria-label="Filter journal topics" style={{ marginTop: 24 }}>
          {TOPICS.map((label) => (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={topic === label}
              className={`view-tab ${topic === label ? "is-active" : ""}`}
              onClick={() => setTopic(label)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="journal-grid" style={{ paddingBottom: 48 }}>
          {visibleArticles.map((article) => {
            const product = getProductById(article.relatedProductId);
            return (
              <article key={article.id} className="journal-card">
                <div className="journal-media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/img/${article.image}`} alt={article.title} />
                </div>
                <div className="journal-body">
                  <div className="journal-meta">
                    <span className="badge badge-muted">{article.category}</span>
                    <span>{article.date}</span>
                    <span>· {article.readTime}</span>
                  </div>
                  <h3>{article.title}</h3>
                  <p>{article.excerpt}</p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                    <button
                      type="button"
                      className="btn btn-dark btn-sm"
                      onClick={() => setActiveArticle(article)}
                    >
                      Read Story <IconArrowRight size={14} />
                    </button>
                    {product && (
                      <Link href={`/detail/${product.id}`} className="btn btn-outline btn-sm">
                        View Gear
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {activeArticle && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="journal-page-modal-title"
          onClick={() => setActiveArticle(null)}
        >
          <div className="modal-card" onClick={(event) => event.stopPropagation()}>
            <div className="modal-head">
              <div>
                <div className="journal-meta" style={{ marginBottom: 8 }}>
                  <span className="badge badge-accent">{activeArticle.category}</span>
                  <span>{activeArticle.date}</span>
                  <span>· {activeArticle.readTime}</span>
                </div>
                <h2 id="journal-page-modal-title">{activeArticle.title}</h2>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close article"
                onClick={() => setActiveArticle(null)}
              >
                <IconX size={18} />
              </button>
            </div>
            <div className="tab-prose" style={{ marginBottom: 22 }}>
              {activeArticle.body.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link
                href={`/detail/${activeArticle.relatedProductId}`}
                className="btn btn-primary"
                onClick={() => setActiveArticle(null)}
              >
                Shop Featured Piece
              </Link>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setActiveArticle(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
