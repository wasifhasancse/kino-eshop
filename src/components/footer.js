"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Kbd } from "@heroui/react";
import { IconClock, IconMail, IconMapPin, IconPhone } from "./icons";
import { useStore } from "./storefront-context";

export function Footer() {
  const pathname = usePathname();
  const { storeSettings, currentUser, isAdmin } = useStore();
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return null;
  }
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" className="brand-mark">
              <span className="brand-tile">K</span>
              <span className="brand-text">
                <span className="brand-name">{storeSettings.name}</span>
                <span className="brand-sub" style={{ color: "#8f98a6" }}>
                  {storeSettings.tagline}
                </span>
              </span>
            </Link>
            <p>
              Thoughtfully selected tech, apparel, home objects, and daily skincare built around
              lasting quality and calm design.
            </p>
          </div>

          <div className="footer-col">
            <h4>Explore {storeSettings.name}</h4>
            <div className="footer-links">
              <Link href="/shop">All Products</Link>
              <Link href="/collections">Collections &amp; Sets</Link>
              <Link href="/deals">Deals &amp; Offers</Link>
              <Link href="/journal">Journal &amp; Guides</Link>
              <Link href="/about">About Our Studio</Link>
            </div>
          </div>

          <div className="footer-col">
            <h4>Your Account</h4>
            <div className="footer-links">
              <Link href={currentUser ? "/account" : "/login"}>
                {currentUser ? "My Profile" : "Sign In / Demo"}
              </Link>
              <Link href="/account?tab=orders">Purchased Items</Link>
              <Link href="/track-order">Track Order</Link>
              <Link href="/shop?view=favorites">Saved Wishlist</Link>
              <Link href="/cart">Shopping Bag</Link>
              <Link href={isAdmin ? "/admin" : "/login?next=/admin"}>Admin Dashboard</Link>
            </div>
          </div>

          <div className="footer-col">
            <h4>Get In Touch</h4>
            <div className="footer-contact-item">
              <IconMapPin size={16} />
              <span>{storeSettings.address}</span>
            </div>
            <div className="footer-contact-item">
              <IconMail size={16} />
              <span>{storeSettings.email}</span>
            </div>
            <div className="footer-contact-item">
              <IconPhone size={16} />
              <span>{storeSettings.phone}</span>
            </div>
            <div className="footer-contact-item">
              <IconClock size={16} />
              <span>{storeSettings.hours}</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} {storeSettings.name}. All rights reserved.</span>
          <span className="kino-kbd-hint">
            <span>Notifications:</span>
            <Kbd>
              <Kbd.Content>Alt + T</Kbd.Content>
            </Kbd>
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/payments.png" alt="Accepted payment methods" className="footer-payments" />
        </div>
      </div>
    </footer>
  );
}
