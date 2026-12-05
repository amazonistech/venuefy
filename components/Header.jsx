"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import CustomerNav from "./CustomerNav";
import SearchBar from "./SearchBar";
import { useSaved } from "./useSaved";
import { partnerPortal } from "../lib/publicApi";
export default function Header({ variant = "default" }) {
  const home = variant === "home",
    compact = variant === "detail";
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const saved = useSaved();
  return (
    <header
      className={`site-header ${home ? "home-header" : ""} ${compact ? "detail-header" : ""}`}
    >
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="Venuefy home">
          <img
            src={home ? "/images/figma/logo-light.svg" : "/images/logo2.png"}
            alt="Venuefy™"
          />
        </Link>
        {compact ? (
          <SearchBar />
        ) : (
          <nav className="top-nav" aria-label="Main navigation">
            <Link
              href="/venues"
              aria-current={
                pathname === "/" || pathname.startsWith("/venues")
                  ? "page"
                  : undefined
              }
            >
              Venues
            </Link>
            <Link
              href="/services"
              aria-current={
                pathname.startsWith("/services") ? "page" : undefined
              }
            >
              Services
            </Link>
            <div
              className="partner-menu"
              onMouseEnter={() => setOpen(true)}
              onMouseLeave={() => setOpen(false)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") setOpen(false);
              }}
            >
              <button
                className="active partner-nav"
                type="button"
                aria-expanded={open}
                aria-controls="partner-options"
                onClick={() => setOpen(!open)}
              >
                List &amp; Manage Your Venue <small>Free</small>
                <i className="ri-arrow-down-s-line" />
              </button>
              <div
                id="partner-options"
                className="partner-options"
                hidden={!open}
              >
                <a href={partnerPortal + "/signup"}>
                  <strong>
                    List Your Venue <small>FREE</small>
                  </strong>
                  <span>Grow your business with Venuefy</span>
                </a>
                <a href={partnerPortal + "/login"}>
                  <strong>Partner Login</strong>
                  <span>Access your venue dashboard</span>
                </a>
              </div>
            </div>
          </nav>
        )}
        <div className="header-actions">
          {!compact && (
            <>
              <Link
                href="/compare"
                aria-label="Compare venues"
                title="Compare and Shortlist"
              >
                <img src="/images/figma/compare.svg" alt="" />
              </Link>
              <Link
                href="/shortlist"
                aria-label="Shortlisted venues"
                title="Compare and Shortlist"
              >
                <i className="ri-poker-hearts-line" />
              </Link>
            </>
          )}
          <CustomerNav />
        </div>
      </div>
    </header>
  );
}
