import Link from "next/link";
import { STORE_INFO } from "../lib/catalog";
import { IconClock, IconMail, IconMapPin, IconPhone } from "./icons";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" className="brand-mark">
              <span className="brand-tile">K</span>
              <span className="brand-text">
                <span className="brand-name">{STORE_INFO.name}</span>
                <span className="brand-sub" style={{ color: "#8f98a6" }}>
                  {STORE_INFO.tagline}
                </span>
              </span>
            </Link>
            <p>
              Thoughtfully selected tech, apparel, home objects, and daily skincare built around
              lasting quality and calm design.
            </p>
          </div>

          <div className="footer-col">
            <h4>Quick Shop</h4>
            <div className="footer-links">
              <Link href="/shop">All Products</Link>
              <Link href="/shop?category=electronics">Electronics</Link>
              <Link href="/shop?category=fashion">Fashion</Link>
              <Link href="/shop?category=home">Home &amp; Living</Link>
              <Link href="/contact">Contact Us</Link>
            </div>
          </div>

          <div className="footer-col">
            <h4>Your Account</h4>
            <div className="footer-links">
              <Link href="/shop?view=favorites">Saved Wishlist</Link>
              <Link href="/shop?view=compare">Compare Items</Link>
              <Link href="/cart">Shopping Cart</Link>
              <Link href="/checkout">Checkout</Link>
              <Link href="/contact">Support & FAQs</Link>
            </div>
          </div>

          <div className="footer-col">
            <h4>Get In Touch</h4>
            <div className="footer-contact-item">
              <IconMapPin size={16} />
              <span>{STORE_INFO.address}</span>
            </div>
            <div className="footer-contact-item">
              <IconMail size={16} />
              <span>{STORE_INFO.email}</span>
            </div>
            <div className="footer-contact-item">
              <IconPhone size={16} />
              <span>{STORE_INFO.phone}</span>
            </div>
            <div className="footer-contact-item">
              <IconClock size={16} />
              <span>{STORE_INFO.hours}</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} {STORE_INFO.name}. All rights reserved.</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/payments.png" alt="Accepted payment methods" className="footer-payments" />
        </div>
      </div>
    </footer>
  );
}
