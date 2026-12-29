"use client";

import Link from "next/link";
import ResponsiveImage from "./ResponsiveImage";
import CardCarousel from "./CardCarousel";
import VenueBadge from "./VenueBadge";
import { toggleSaved, useSaved } from "./useSaved";

export default function VenueCard({
  venue,
  imageSlider = true,
  homepage = false,
}) {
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
            hoverOnly={homepage}
          />
        ) : (
          <Link href={venue.href} aria-label={venue.name}>
            {venue.image || venue.images?.[0] ? (
              <ResponsiveImage
                fill
                src={venue.image || venue.images[0]}
                alt=""
                loading="lazy"
              />
            ) : (
              <i className="ri-building-line" aria-hidden="true" />
            )}
          </Link>
        )}
        <div className="venue-badges">
          {homepage ? (
            venue.founderPartner && (
              <VenueBadge venue={{ founderPartner: true }} />
            )
          ) : (
            <VenueBadge venue={venue} />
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
          {!homepage && venue.rating ? (
            <span>
              <i className="ri-star-fill" aria-hidden="true" />{" "}
              {venue.rating || 0}
            </span>
          ) : null}
        </div>
        {homepage ? (
          <div className="home-card-meta">
            {venue.location && (
              <div className="muted card-location">
                <img
                  src="/images/figma/landing-exact/a62e7e75541a6107.svg"
                  alt=""
                />
                <span>{venue.location}</span>
              </div>
            )}
            <span
              className="home-card-rating"
              aria-label={
                venue.reviews > 0
                  ? `${venue.rating || 0} out of 5, ${venue.reviews} reviews`
                  : "No reviews yet"
              }
            >
              <i className="ri-star-fill" aria-hidden="true" />
              {venue.reviews > 0 && (
                <>
                  <span>{venue.rating || 0}</span>
                  <small>({venue.reviews})</small>
                </>
              )}
            </span>
          </div>
        ) : (
          venue.location && (
            <div className="muted card-location">
              <img
                src="/images/figma/landing-exact/a62e7e75541a6107.svg"
                alt=""
              />{" "}
              <span>{venue.location}</span>
            </div>
          )
        )}
        {venue.guests && (
          <div className="muted card-guests">
            <img
              src="/images/figma/landing-exact/5130eccb6ef6d272.svg"
              alt=""
            />{" "}
            <span>{venue.guests}</span>
          </div>
        )}
        <div className="card-price">
          <strong>
            {venue.rawPrice != null ? (
              <>
                <span className="card-currency">₹</span>
                {venue.price.replace(/^₹\s*/, "")}
              </>
            ) : (
              venue.price
            )}
          </strong>{" "}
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
