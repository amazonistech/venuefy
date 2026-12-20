"use client";
import Script from "next/script";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { publicApi, hrefWith } from "../lib/publicApi";
import { setSession } from "./customerSession";
export default function GoogleCustomerSignIn({ next }) {
  const router = useRouter(),
    host = useRef(null),
    started = useRef(false),
    submitting = useRef(false);
  const [attempt, setAttempt] = useState(0);
  const [ready, setReady] = useState(false),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [registration, setRegistration] = useState(null),
    [preparing, setPreparing] = useState(true);
  const receive = useCallback(
    async ({ credential }) => {
      if (submitting.current) return;
      submitting.current = true;
      host.current?.replaceChildren();
      setBusy(true);
      setError("");
      try {
        const data = await publicApi("/auth/google", {
          body: { credential },
          credentials: "include",
        });
        if (data.needsRegistration) {
          setRegistration(data);
          return;
        }
        if (data.user?.role !== "customer")
          throw new Error(
            "Google sign-in is available only for customer accounts.",
          );
        setSession(data);
        router.replace(next);
      } catch (failure) {
        setError(failure.message);
        started.current = false;
        setPreparing(true);
        setAttempt((value) => value + 1);
      } finally {
        submitting.current = false;
        setBusy(false);
      }
    },
    [next, router],
  );
  useEffect(() => {
    if (
      !ready ||
      registration ||
      started.current ||
      !host.current ||
      !window.google?.accounts?.id
    )
      return;
    const controller = new AbortController();
    started.current = true;
    setPreparing(true);
    host.current.replaceChildren();
    publicApi("/auth/google/nonce", {
      credentials: "include",
      signal: controller.signal,
    })
      .then((data) => {
        if (controller.signal.aborted || !host.current) return;
        window.google.accounts.id.initialize({
          client_id: data.clientId,
          nonce: data.nonce,
          callback: receive,
          auto_select: false,
        });
        window.google.accounts.id.renderButton(host.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "pill",
          width: Math.min(360, host.current.clientWidth || 280),
        });
        setPreparing(false);
      })
      .catch((failure) => {
        if (!controller.signal.aborted) {
          setError(failure.message);
          setPreparing(false);
          started.current = false;
        }
      });
    return () => {
      controller.abort();
      started.current = false;
    };
  }, [ready, receive, attempt, registration]);
  async function complete(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const phone = new FormData(event.currentTarget).get("phone");
      const data = await publicApi("/auth/google/complete", {
        body: { phone, registrationToken: registration.registrationToken },
        credentials: "include",
      });
      sessionStorage.setItem("venuefy:pending-phone", data.phone);
      router.push(hrefWith("/verify-phone", { next, google: "1" }));
    } catch (failure) {
      setError(
        Object.values(failure.fields || {}).join(" ") || failure.message,
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      className="google-customer-signin"
      aria-label="Google customer sign-in"
    >
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => setReady(true)}
        onError={() => {
          setPreparing(false);
          setError("Google sign-in could not load. Please try again.");
        }}
      />
      <div className="auth-divider">
        <span>or</span>
      </div>
      {registration ? (
        <form className="vf-form" onSubmit={complete}>
          <p>
            Welcome, {registration.name || "there"}. Add your mobile number to
            complete your customer account.
          </p>
          <label>
            Mobile number *
            <input
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              pattern="[6-9][0-9]{9}"
              maxLength={10}
              placeholder="Enter 10-digit mobile number"
              required
            />
          </label>
          <button className="vf-button" disabled={busy}>
            Continue to mobile verification
          </button>
        </form>
      ) : (
        <>
          {(busy || preparing) && <p role="status" className="google-signin-status">{busy ? "Checking your Google account…" : "Preparing Google sign-in…"}</p>}
          <div ref={host} className="google-button-host" aria-busy={busy || preparing} />
        </>
      )}
      {error && (
        <p role="alert" className="vf-error">
          {error}
        </p>
      )}
      {/verify your phone/i.test(error) && (
        <Link href={hrefWith("/verify-phone", { next })}>Verify mobile</Link>
      )}
      {error && !registration && (
        <button
          type="button"
          className="vf-text-button"
          onClick={() => {
            setError("");
            setReady(true);
            setAttempt((value) => value + 1);
          }}
        >
          Retry Google sign-in
        </button>
      )}
    </section>
  );
}
