"use client";

import { useState } from "react";
import Header from "./Header";
import Footer from "./Footer";
import { publicApi } from "../lib/publicApi";
import { supportContacts } from "../lib/supportContacts";
import { company } from "../lib/company";

export default function ContactPage({ subject }) {
  const [feedback, setFeedback] = useState({});
  const [busy, setBusy] = useState(false);
  async function send(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const body = Object.fromEntries(
      [...new FormData(form)].map(([key, value]) => [key, value.trim()]),
    );
    setBusy(true);
    setFeedback({});
    try {
      const data = await publicApi("/contact", { body });
      setFeedback({ reference: data.reference });
      form.reset();
    } catch (error) {
      setFeedback({ error: error.message, fields: error.fields });
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Header />
      <main className="customer-contact-page">
        <section className="editorial-hero">
          <div className="container">
            <span className="vf-kicker">Venuefy support</span>
            <h1>How can we help?</h1>
            <p>Get help with a listing, an enquiry or a booking.</p>
          </div>
        </section>
        <div className="container contact-layout">
          <aside className="contact-info">
            <h2>Talk to Venuefy</h2>
            {Object.values(supportContacts).map((contact) => (
              <div key={contact.label}>
                <h3>{contact.label}</h3>
                <a href={`tel:${contact.tel}`}>
                  <i className="ri-phone-line" aria-hidden="true" />{" "}
                  {contact.phone}
                </a>
                <a href={`mailto:${contact.email}`}>
                  <i className="ri-mail-line" aria-hidden="true" />{" "}
                  {contact.email}
                </a>
              </div>
            ))}
            <div>
              <h3>Registered office</h3>
              <address>
                {company.name}
                <br />
                {company.address}
              </address>
            </div>
            <p>
              For booking or payment concerns, include your booking reference so
              we can find the right record.
            </p>
          </aside>
          <section className="vf-panel contact-message-card">
            <span className="flow-eyebrow">LET’S TALK</span>
            <h2>Send us a message</h2>
            <p className="flow-intro">
              Tell us what you need. We’re here to help with your next
              celebration.
            </p>
            <form className="vf-form" onSubmit={send}>
              <div className="vf-field-grid">
                {[
                  ["name", "Full name", "text", 2, 100, true],
                  ["email", "Email address", "email", 0, 254, true],
                  ["phone", "Phone number", "tel", 10, 20, true],
                  ["subject", "Subject", "text", 2, 200, true],
                ].map(([key, label, type, min, max, required]) => (
                  <label key={key}>
                    {label}
                    {required && " *"}
                    <input
                      name={key}
                      placeholder={
                        {
                          name: "Your full name",
                          email: "you@example.com",
                          phone: "Your mobile number",
                          subject: "How can we help?",
                        }[key]
                      }
                      type={type}
                      minLength={min}
                      maxLength={max}
                      required={required}
                      pattern={
                        key === "phone" ? "[+0-9 ()-]{10,20}" : undefined
                      }
                      onInput={
                        key === "phone"
                          ? (event) => {
                              const digits = event.currentTarget.value.replace(
                                /\D/g,
                                "",
                              );
                              event.currentTarget.setCustomValidity(
                                digits.length >= 10 && digits.length <= 15
                                  ? ""
                                  : "Enter a valid phone number with 10 to 15 digits.",
                              );
                            }
                          : undefined
                      }
                      defaultValue={key === "subject" ? subject : undefined}
                      aria-invalid={Boolean(feedback.fields?.[key])}
                    />
                    {feedback.fields?.[key] && (
                      <small role="alert">{feedback.fields[key]}</small>
                    )}
                  </label>
                ))}
              </div>
              <label>
                Message *
                <textarea
                  name="message"
                  placeholder="Tell us a little more about your query…"
                  rows="5"
                  minLength="10"
                  maxLength="5000"
                  required
                  aria-invalid={Boolean(feedback.fields?.message)}
                />
                {feedback.fields?.message && (
                  <small role="alert">{feedback.fields.message}</small>
                )}
              </label>
              {feedback.error && (
                <p role="alert" className="vf-error">
                  {feedback.error}
                </p>
              )}
              {feedback.reference && (
                <p role="status" className="vf-success">
                  Your message was received. Reference {feedback.reference}.
                </p>
              )}
              <button type="submit" className="vf-button" disabled={busy}>
                {busy ? "Sending…" : "Send message"}{" "}
                <i className="ri-arrow-right-line" aria-hidden="true" />
              </button>
            </form>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
