"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import CustomerNav from "./CustomerNav";
import SearchBar from "./SearchBar";
import { partnerPortal } from "../lib/publicApi";
export default function Header({ variant = "default" }) {
  const home = variant === "home",
    compact = variant === "detail";
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [glass, setGlass] = useState(null);
  function moveGlass(event) {
    const link = event.currentTarget;
    setGlass({
      left: link.offsetLeft,
      top: link.offsetTop,
      width: link.offsetWidth,
      height: link.offsetHeight,
    });
  }
  return (
    <header
      className={`site-header ${home ? "home-header" : ""} ${compact ? "detail-header" : ""}`}
    >
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="Venuefy home">
          <img
            src={
              home ? "/images/figma/home-final/logo.svg" : "/images/logo2.png"
            }
            alt="Venuefy™"
          />
        </Link>
        {compact ? (
          <SearchBar />
        ) : (
          <nav
            className="top-nav sliding-glass-nav"
            aria-label="Main navigation"
            onMouseLeave={() => setGlass(null)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget))
                setGlass(null);
            }}
          >
            <Link
              href="/venues"
              onMouseEnter={moveGlass}
              onFocus={moveGlass}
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
              onMouseEnter={moveGlass}
              onFocus={moveGlass}
              aria-current={
                pathname.startsWith("/services") ? "page" : undefined
              }
            >
              Services
            </Link>
            <div
              className="partner-menu"
              onMouseEnter={() => {
                setOpen(true);
                setGlass(null);
              }}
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
                <i className="ri-arrow-down-s-line" aria-hidden="true" />
              </button>
              <div
                id="partner-options"
                className="partner-options"
                hidden={!open}
              >
                <a href={partnerPortal + "/signup"}>
                  <i
                    className="ri-building-line partner-option-icon"
                    aria-hidden="true"
                  />
                  <span className="partner-option-text">
                    <strong>
                      List Your Venue <small>FREE</small>
                    </strong>
                    <span>Gro your business with Venuefy</span>
                  </span>
                </a>
                <a href={partnerPortal + "/login"}>
                  <i
                    className="ri-login-box-line partner-option-icon"
                    aria-hidden="true"
                  />
                  <span className="partner-option-text">
                    <strong>Partner Login</strong>
                    <span>Access your venue dashboard</span>
                  </span>
                </a>
              </div>
            </div>
            <span
              className="nav-glass-lens"
              aria-hidden="true"
              style={{
                opacity: glass ? 1 : 0,
                transform: `translate3d(${glass?.left || 0}px,${glass?.top || 0}px,0)`,
                width: glass?.width || 0,
                height: glass?.height || 0,
              }}
            />
          </nav>
        )}
        <div className="header-actions">
          {!compact && (
            <>
              <Link
                href="/compare"
                className="header-utility-icon"
                aria-label="Compare venues"
                title="Compare and Shortlist"
              >
                <img
                  src={
                    home
                      ? "/images/figma/home-final/compare.svg"
                      : "/images/figma/compare.svg"
                  }
                  alt=""
                />
              </Link>
              <Link
                href="/shortlist"
                className="header-utility-icon"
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
