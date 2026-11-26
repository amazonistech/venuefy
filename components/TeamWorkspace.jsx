"use client";
import { useState } from "react";
import Header from "./Header";
import Footer from "./Footer";
import { useCustomer, customerApi } from "./customerSession";
import useCustomerData from "./useCustomerData";
import Link from "next/link";
export default function TeamWorkspace() {
  const user = useCustomer(),
    members = useCustomerData(user ? "/master-system/memberships" : null);
  const [membership, setMembership] = useState(""),
    [tab, setTab] = useState("bookings"),
    [error, setError] = useState("");
  const rows = useCustomerData(
    membership ? `/master-system/staff/${membership}/${tab}` : null,
  );
  async function action(row, value) {
    setError("");
    try {
      await customerApi(
        `/master-system/staff/${membership}/bookings/${row._id}/${value}`,
        {
          body:
            value === "reject"
              ? { reason: "Declined by assigned staff member." }
              : {},
        },
      );
      rows.reload();
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <>
      <Header />
      <main className="container account-content">
        <h1>Team workspace</h1>
        {!user ? (
          <Link href="/login?next=%2Faccount%2Fteam">Log in to continue</Link>
        ) : (
          <>
            <label>
              Business
              <select
                className="form-select"
                value={membership}
                onChange={(e) => setMembership(e.target.value)}
              >
                <option value="">Choose a membership</option>
                {members.data
                  ?.filter((m) => m.status === "active")
                  .map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.vendor?.businessName} — {m.publicId}
                    </option>
                  ))}
              </select>
            </label>
            {!members.loading && !members.data?.length && (
              <p>No business memberships have been assigned to this account.</p>
            )}
            <nav className="account-links">
              {["bookings", "enquiries", "service-requests"].map((t) => (
                <button
                  className="vf-button outline"
                  key={t}
                  onClick={() => setTab(t)}
                >
                  {t.replaceAll("-", " ")}
                </button>
              ))}
            </nav>
            {(error || rows.error || members.error) && (
              <p role="alert">
                {error || rows.error?.message || members.error?.message}
              </p>
            )}
            {rows.data?.map((r) => (
              <section className="vf-panel" key={r._id}>
                <h2>{r.publicId || r.reference}</h2>
                <p>
                  {r.eventType || r.serviceName} · {r.packageName} · {r.status}
                </p>
                {tab === "bookings" &&
                  r.status === "awaiting_owner_approval" && (
                    <>
                      <button
                        className="vf-button"
                        onClick={() => action(r, "accept")}
                      >
                        Approve
                      </button>{" "}
                      <button
                        className="vf-button outline"
                        onClick={() => action(r, "reject")}
                      >
                        Decline
                      </button>
                    </>
                  )}
              </section>
            ))}
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
