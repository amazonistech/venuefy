"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { publicApi } from "../lib/publicApi";
import { customerApi, useCustomer } from "./customerSession";
import RichText from "./RichText";

export default function PublishedPolicy({ slug, children }) {
  const [policy, setPolicy] = useState(null),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    user = useCustomer();
  useEffect(() => {
    const controller = new AbortController();
    publicApi(`/policies/${slug}`, { signal: controller.signal })
      .then(setPolicy)
      .catch((error) => {
        if (!controller.signal.aborted && !children)
          setMessage(
            error.status === 404
              ? "This policy has not been published yet."
              : error.message,
          );
      });
    return () => controller.abort();
  }, [slug, children]);
  if (!policy)
    return children || <p role="status">{message || "Loading policy…"}</p>;
  return (
    <article className="card p-4 p-lg-5">
      <h1>{policy.title}</h1>
      <p className="text-muted">
        Version {policy.version} · Effective{" "}
        {new Date(policy.effectiveAt).toLocaleDateString("en-IN")}
      </p>
      <RichText value={policy.content} />
      <div className="mt-4">
        {user ? (
          <button
            className="btn btn-primary"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await customerApi(`/policies/${policy._id}/accept`, {
                  body: { version: policy.version },
                });
                setMessage("Your acceptance has been recorded.");
              } catch (error) {
                setMessage(error.message);
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? "Saving…" : "I have read and accept this version"}
          </button>
        ) : (
          <Link href="/login">Sign in to record your acceptance</Link>
        )}
        {message && (
          <p role="status" className="mt-3">
            {message}
          </p>
        )}
      </div>
    </article>
  );
}
export function PublishedPolicyLinks({ links = [] }) {
  const [rows, setRows] = useState([]);
  useEffect(() => {
    const c = new AbortController();
    publicApi("/policies", { signal: c.signal })
      .then(setRows)
      .catch(() => {});
    return () => c.abort();
  }, []);
  const publishedBySlug = new Map(rows.map((row) => [row.slug, row]));
  const visible = links.filter(
    ([, href]) => publishedBySlug.get(href.slice(1))?.footer !== false,
  );
  const existing = new Set(links.map(([, href]) => href.slice(1)));
  const extra = rows.filter((row) => row.footer && !existing.has(row.slug));
  return (
    <>
      {visible.map(([text, href]) => (
        <Link key={href} href={href}>
          {text}
        </Link>
      ))}
      {extra.map((row) => (
        <Link key={row.slug} href={`/policies/${row.slug}`}>
          {row.title}
        </Link>
      ))}
    </>
  );
}
