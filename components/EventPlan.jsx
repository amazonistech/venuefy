"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "./Header";
import Footer from "./Footer";
import { customerApi, useCustomer } from "./customerSession";
import useCustomerData from "./useCustomerData";
import { indiaTime, paise, stateLabel } from "../lib/bookingDisplay";
export default function EventPlan() {
  const customer = useCustomer(),
    groups = useCustomerData(customer ? "/booking-groups" : null);
  const [items, setItems] = useState([]),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    try {
      setItems(JSON.parse(localStorage.getItem("venuefy:event-plan") || "[]"));
    } catch {}
  }, []);
  function remove(index) {
    const next = items.filter((_, i) => i !== index);
    setItems(next);
    localStorage.setItem("venuefy:event-plan", JSON.stringify(next));
  }
  async function submit() {
    setBusy(true);
    setError("");
    try {
      const payload = JSON.stringify(items);
      let previous;
      try {
        previous = JSON.parse(
          sessionStorage.getItem("venuefy:event-plan-request") || "null",
        );
      } catch {}
      const key =
        previous?.payload === payload ? previous.key : crypto.randomUUID();
      sessionStorage.setItem(
        "venuefy:event-plan-request",
        JSON.stringify({ payload, key }),
      );
      await customerApi("/booking-groups", {
        body: { items },
        headers: { "Idempotency-Key": key },
      });
      localStorage.removeItem("venuefy:event-plan");
      sessionStorage.removeItem("venuefy:event-plan-request");
      setItems([]);
      groups.reload();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Header />
      <main className="container account-content">
        <h1>Your event plan</h1>
        <p>
          Combine venue and service requests under one reference. Each business
          approves its own item; venue advances are paid through that booking
          after approval. Service rates require provider confirmation.
        </p>
        <nav className="account-links">
          <Link href="/venues">Add venue</Link>
          <Link href="/services/list">Add service</Link>
          <Link href="/bookings">My bookings</Link>
        </nav>
        {items.map((x, i) => (
          <article className="vf-panel" key={i}>
            <h2>{x.name}</h2>
            <p>
              {x.packageName} · {indiaTime(x.startAt)}{" "}
              {x.guests ? `· ${x.guests} guests` : ""}
            </p>
            <button
              className="vf-button outline"
              onClick={() => remove(i)}
              disabled={busy}
            >
              Remove
            </button>
          </article>
        ))}
        {error && <p role="alert">{error}</p>}
        {customer ? (
          <button
            className="vf-button"
            disabled={busy || items.length < 2}
            onClick={submit}
          >
            {busy ? "Submitting…" : "Submit all requests"}
          </button>
        ) : (
          <Link href="/login?next=%2Fplan-event">Log in to submit</Link>
        )}
        <h2 className="mt-5">Submitted event plans</h2>
        {groups.error && <p role="alert">{groups.error.message}</p>}
        {groups.data?.map((group) => (
          <section className="vf-panel" key={group._id}>
            <h3>{group.publicId}</h3>
            {group.items.map((item) => (
              <article key={item.publicId}>
                <strong>{item.name}</strong>
                <p>
                  {item.publicId} · {stateLabel(item.fulfilment?.status)}
                </p>
                {item.booking && (
                  <>
                    <p>{paise(item.fulfilment?.price?.totalPaise)}</p>
                    <Link href={"/bookings/" + item.booking}>
                      Manage booking &amp; payment
                    </Link>
                  </>
                )}
                {item.serviceRequest && (
                  <Link href="/bookings#service-bookings-heading">
                    View service request
                  </Link>
                )}
              </article>
            ))}
          </section>
        ))}
      </main>
      <Footer />
    </>
  );
}
