"use client";

import { useState } from "react";
import { FAQS } from "../lib/catalog";
import {
  IconCheck,
  IconChevronDown,
  IconClock,
  IconMail,
  IconMapPin,
  IconPhone,
} from "./icons";
import { useStore } from "./storefront-context";
import { Breadcrumb } from "./ui";

export function ContactView() {
  const { storeSettings, submitMessage, pushToast } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState("");
  const [openFaq, setOpenFaq] = useState(0);

  function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    if (name.trim().length < 2) {
      setFormError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError("Please enter a valid email address so we can reply.");
      return;
    }
    if (subject.trim().length < 3 || message.trim().length < 10) {
      setFormError("Please add a brief subject and at least 10 characters in your message.");
      return;
    }
    submitMessage({ name, email, subject, message });
    setSent(true);
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
    pushToast("Message sent", {
      variant: "success",
      description: "Our Dhaka support team will reply within 1 business day.",
    });
  }

  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />

      <div className="container">
        <div className="page-title-block">
          <h1>Contact Us</h1>
          <p>Questions about an order, sizing, or a product? Our team is happy to help.</p>
        </div>

        <div className="contact-layout">
          <div className="panel-card">
            <h2>Send a Message</h2>
            {sent && (
              <div className="alert alert-success" role="status">
                <IconCheck size={17} />
                <span>Thank you! Your message has been received and we&apos;ll reply shortly.</span>
              </div>
            )}
            {formError && (
              <div className="alert alert-error" role="alert">
                <span>{formError}</span>
              </div>
            )}
            <form onSubmit={handleSubmit} noValidate className="form-grid">
              <div className="form-field">
                <label htmlFor="contact-name">Your Name<span className="form-req">*</span></label>
                <input
                  id="contact-name"
                  className="input"
                  type="text"
                  required
                  placeholder="Nusrat Jahan"
                  value={name}
                  onChange={(event) => {
                    setFormError("");
                    setName(event.target.value);
                  }}
                />
              </div>
              <div className="form-field">
                <label htmlFor="contact-email">Email Address<span className="form-req">*</span></label>
                <input
                  id="contact-email"
                  className="input"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => {
                    setFormError("");
                    setEmail(event.target.value);
                  }}
                />
                <span className="form-hint">We send our response to this email and your profile inbox.</span>
              </div>
              <div className="form-field is-full">
                <label htmlFor="contact-subject">Subject<span className="form-req">*</span></label>
                <input
                  id="contact-subject"
                  className="input"
                  type="text"
                  required
                  placeholder="Order inquiry, sizing help, or returns"
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                />
              </div>
              <div className="form-field is-full">
                <label htmlFor="contact-message">Message</label>
                <textarea
                  id="contact-message"
                  className="textarea"
                  rows={5}
                  required
                  placeholder="How can we help?"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                />
              </div>
              <div className="form-field is-full">
                <button type="submit" className="btn btn-primary btn-lg">
                  Send Message
                </button>
              </div>
            </form>
          </div>

          <div>
            <div className="panel-card">
              <h3>Visit or Reach Us</h3>
              <div className="contact-info-list">
                <div className="contact-info-item">
                  <span className="contact-icon-box">
                    <IconMapPin size={18} />
                  </span>
                  <div>
                    <h4>Flagship Studio</h4>
                    <p>{storeSettings.address}</p>
                  </div>
                </div>
                <div className="contact-info-item">
                  <span className="contact-icon-box">
                    <IconMail size={18} />
                  </span>
                  <div>
                    <h4>Email</h4>
                    <p>{storeSettings.email}</p>
                  </div>
                </div>
                <div className="contact-info-item">
                  <span className="contact-icon-box">
                    <IconPhone size={18} />
                  </span>
                  <div>
                    <h4>Phone</h4>
                    <p>{storeSettings.phone}</p>
                  </div>
                </div>
                <div className="contact-info-item">
                  <span className="contact-icon-box">
                    <IconClock size={18} />
                  </span>
                  <div>
                    <h4>Hours</h4>
                    <p>{storeSettings.hours}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="map-frame">
              <iframe
                title="Kino Dhaka Flagship Studio Map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14602.700311876228!2d90.3941157!3d23.794582!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755c70c15ea1de1%3A0x97856381e88fb311!2sBanani%2C%20Dhaka%201213%2C%20Bangladesh!5e0!3m2!1sen!2sbd!4v1700000000000!5m2!1sen!2sbd"
                loading="lazy"
                allowFullScreen
              />
            </div>
          </div>
        </div>

        <section className="section" style={{ paddingTop: 12 }}>
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Support</span>
              <h2 className="section-title">Frequently Asked Questions</h2>
            </div>
          </div>
          <div className="faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className={`faq-item ${isOpen ? "is-open" : ""}`}>
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <IconChevronDown size={18} />
                  </button>
                  {isOpen && <div className="faq-answer">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
