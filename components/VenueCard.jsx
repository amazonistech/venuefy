"use client";

import Link from "next/link";
import CardCarousel from "./CardCarousel";
import { toggleSaved, useSaved } from "./useSaved";

export default function VenueCard({ venue, imageSlider = true }) {
  const { shortlist = [] } = useSaved();
  const selected = shortlist.some(({ id }) => id === venue.id);
  return (
    <article className="venue-card">
      <div className="card-image">
        {imageSlider ? (
          <CardCarousel
            images={venue.images || (venue.image ? [venue.image] : [])}
            href={venue.href}
            name={venue.name}
          />
        ) : (
          <Link href={venue.href} aria-label={venue.name}>
            {venue.image || venue.images?.[0] ? (
              <img src={venue.image || venue.images[0]} alt="" loading="lazy" />
            ) : (
              <i className="ri-building-line" aria-hidden="true" />
            )}
          </Link>
        )}
        <div className="venue-badges">
          {venue.founderPartner && (
            <span className="founder-partner">Founder Partner</span>
          )}
          {venue.verified && (
            <span className="verified">
              <i className="ri-star-fill" /> Verified Venue
            </span>
          )}
          {venue.sponsored && <span className="verified">Sponsored</span>}
          {!venue.sponsored && venue.guestFavourite && (
            <span className="verified">Guest Favourite</span>
          )}
        </div>
        <button
          type="button"
          className="favorite"
          aria-pressed={selected}
          aria-label={`${selected ? "Remove from shortlist" : "Shortlist"} ${venue.name}`}
          onClick={() => toggleSaved("shortlist", venue)}
        >
          <i
            className={
              selected ? "ri-poker-hearts-fill" : "ri-poker-hearts-line"
            }
            aria-hidden="true"
          />
        </button>
      </div>
      <div className="card-body">
        <div className="card-title">
          <Link href={venue.href}>
            <strong>{venue.name}</strong>
          </Link>
          {venue.rating ? (
            <span>
              ★ {venue.rating} {venue.reviews ? `(${venue.reviews})` : ""}
            </span>
          ) : null}
        </div>
        {venue.location && (
          <div className="muted card-location">
            <i className="ri-map-pin-line" /> {venue.location}
          </div>
        )}
        {venue.guests && (
          <div className="muted card-guests">
            <i className="ri-group-line" /> {venue.guests}
          </div>
        )}
        <div className="card-price">
          {venue.price}{" "}
          <small>
            {venue.rawPrice != null
              ? venue.isFixedPrice
                ? "/ event onwards"
                : "/ plate onwards"
              : ""}
          </small>
        </div>
      </div>
    </article>
  );
}
