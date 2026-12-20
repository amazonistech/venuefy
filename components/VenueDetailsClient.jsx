"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  displayPolicies,
  displayIcon,
  venueFacts,
} from "../lib/venuePresentation";
import Header from "./Header";
import PickerInput from "./PickerInput";
import Footer from "./Footer";
import DetailsGallery from "./DetailsGallery";
import VenueSection from "./VenueSection";
import ListingMap from "./ListingMap";
import SearchBar from "./SearchBar";
import RichText from "./RichText";
import usePublicData from "./usePublicData";
import { useSaved, toggleSaved } from "./useSaved";
import { hrefWith, publicApi } from "../lib/publicApi";
import { amenityIcon } from "../lib/amenityIcons";
import {
  asIndiaInput,
  earliestVenueStart,
  paise,
  indiaTime,
} from "../lib/bookingDisplay";
import { BasePrice, packageRate } from "./PackagePricing";
import { getImageUrl, mapVenueCard, mapVenueDetails } from "../lib/venueMapper";

function VenueActions({ venue }) {
  const saved = useSaved();
  const [message, setMessage] = useState("");
  async function share() {
    try {
      if (navigator.share)
        await navigator.share({
          title: venue.name,
          url: new URL(venue.href, location.origin).href,
        });
      else {
        await navigator.clipboard.writeText(
          new URL(venue.href, location.origin).href,
        );
        setMessage("Link copied.");
      }
    } catch (error) {
      if (error.name !== "AbortError")
        setMessage("Copy the link from your address bar to share.");
    }
  }
  return (
    <div className="venue-actions">
      <button
        type="button"
        onClick={() =>
          setMessage(toggleSaved("compare", mapVenueCard(venue.record)))
        }
        aria-pressed={saved.compare?.some((item) => item.id === venue.id)}
        aria-label="Compare"
        title="Compare"
      >
        <img src="/images/figma/compare.svg" alt="" />
      </button>
      <button type="button" onClick={share} aria-label="Share" title="Share">
        <i className="ri-share-box-line" />
      </button>
      <button
        type="button"
        onClick={() =>
          setMessage(toggleSaved("saved", mapVenueCard(venue.record)))
        }
        aria-label="Save"
        title="Save"
        aria-pressed={saved.saved?.some((item) => item.id === venue.id)}
      >
        <i className="ri-bookmark-line" />
      </button>
      <button
        type="button"
        aria-label="Shortlist"
        title="Shortlist"
        aria-pressed={saved.shortlist?.some((item) => item.id === venue.id)}
        onClick={() =>
          setMessage(toggleSaved("shortlist", mapVenueCard(venue.record)))
        }
      >
        <i className="ri-poker-hearts-line" />
      </button>
      {message && <small role="status">{message}</small>}
    </div>
  );
}

const bookingBenefits = [
  "Official Venuefy booking confirmation",
  "WhatsApp confirmation from venue owner",
  "Booking & payment record saved",
  "Secure advance payment",
  "Transparent advance & remaining balance",
  "Verified venue partner",
  "Direct venue coordination",
  "Dedicated booking support",
  "Cancellation/refund support as per policy",
  "Easy venue visit scheduling",
];

function BookingBenefits() {
  return (
    <section className="vf-panel booking-trust">
      <h2>
        <i className="ri-shield-check-fill" aria-hidden="true" /> Why pay on
        Venuefy?
      </h2>
      <ul>
        {bookingBenefits.map((benefit) => (
          <li key={benefit}>
            <i className="ri-checkbox-circle-fill" aria-hidden="true" />{" "}
            {benefit}
          </li>
        ))}
      </ul>
    </section>
  );
}

function VenueBookingCard({ venue }) {
  const data = venue.record;
  const packages = data.packages || [];
  const [packageId, setPackage] = useState(() => packages[0]?._id || "");
  const [guests, setGuests] = useState(() =>
    String(packages[0]?.minGuests ?? data.minGuests ?? 1),
  );
  const [start, setStart] = useState("");
  const [now] = useState(Date.now);
  const selected = packages.find((item) => item._id === packageId);
  const method =
    selected?.pricingMethod || (data.isFixedPrice ? "fixed" : "per_plate");
  const count = Number(guests);
  const [quote, setQuote] = useState(null);
  const [quoteError, setQuoteError] = useState("");
  useEffect(() => {
    if (!selected || !Number.isInteger(count) || count < 1) return;
    const controller = new AbortController();
    setQuoteError("");
    const timer = setTimeout(() => {
      publicApi("/bookings/public-estimate", {
        body: { venue: data._id, packageId: selected._id, guests: count },
        signal: controller.signal,
      })
        .then(setQuote)
        .catch((error) => {
          if (!controller.signal.aborted) {
            setQuote(null);
            setQuoteError(error.message);
          }
        });
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [data._id, selected?._id, count]);
  const currentQuote =
    quote?.packageId === packageId && quote?.guests === count ? quote : null;
  const minGuests = selected?.minGuests ?? data.minGuests ?? 1;
  const maxGuests = selected?.maxGuests ?? data.maxGuests ?? 1000000;
  const validGuests =
    Number.isInteger(count) && count >= minGuests && count <= maxGuests;
  const estimate =
    selected && (method === "fixed" || validGuests)
      ? Math.round(selected.price * 100) * (method === "fixed" ? 1 : count) +
        (method === "combined"
          ? Math.round((selected.fixedRental || 0) * 100)
          : 0)
      : null;
  const visitLink = hrefWith(venue.href + "/enquire", { type: "visit" });
  return (
    <section className="vf-panel booking-summary">
      <BasePrice venue={data} selected={selected} starting />
      <div className="venue-booking-tabs">
        {packages.length > 0 && (
          <a href="#venue-booking-fields" aria-current="page">
            Book Event <i className="ri-calendar-line" aria-hidden="true" />
          </a>
        )}
        <Link href={visitLink}>Schedule a Visit</Link>
      </div>
      {packages.length > 0 && (
        <form className="vf-form" action={venue.href + "/book"}>
          <div
            className="vf-field-grid venue-booking-fields"
            id="venue-booking-fields"
          >
            <label>
              <span>Event Date</span>
              <i className="ri-calendar-line" aria-hidden="true" />
              <PickerInput
                type="datetime-local"
                name="start"
                min={asIndiaInput(
                  earliestVenueStart(data, selected, now),
                  Math.ceil,
                )}
                value={start}
                onChange={(event) => setStart(event.target.value)}
              />
            </label>
            <label>
              <span>Guest</span>
              <i className="ri-group-line" aria-hidden="true" />
              <input
                type="number"
                name="guests"
                placeholder="Select Guest"
                min={minGuests}
                max={maxGuests}
                value={guests}
                onChange={(event) => setGuests(event.target.value)}
              />
            </label>
          </div>
          <label>
            Event package
            <select
              name="package"
              value={packageId}
              onChange={(event) => setPackage(event.target.value)}
            >
              <option value="">Choose a package</option>
              {packages.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <section className="venue-booking-cost" aria-live="polite">
            <h3>
              <i className="ri-price-tag-3-line" aria-hidden="true" />
              <span>
                Booking Details
                <small>Secure your date with a small booking amount</small>
              </span>
            </h3>
            <dl>
              <div>
                <dt>
                  {method === "fixed" ? "Event Price" : "Per Plate Price"}
                  <small>Based on the selected package/menu</small>
                </dt>
                <dd>{selected ? packageRate(data, selected) : venue.price}</dd>
              </div>
              <div>
                <dt>
                  Total Booking Value
                  <small>
                    Actual event value (as per selected package/menu)
                  </small>
                </dt>
                <dd>
                  <strong>{estimate != null ? paise(estimate) : "—"}</strong>
                </dd>
              </div>
              <div>
                <dt>
                  Remaining Amount<small>Payable later (before event)</small>
                </dt>
                <dd>
                  {currentQuote
                    ? paise(currentQuote.remainingAmountPaise)
                    : validGuests
                      ? "Calculating…"
                      : "—"}
                </dd>
              </div>
              <div>
                <dt>
                  <strong>Book Now</strong> (Booking Amount)
                  <small>This amount is paid now to confirm your booking</small>
                </dt>
                <dd>
                  {currentQuote
                    ? paise(currentQuote.estimatedAdvancePaise)
                    : validGuests
                      ? "Calculating…"
                      : "—"}
                </dd>
              </div>
            </dl>
            {quoteError && (
              <p role="alert" className="vf-error">
                {quoteError}
              </p>
            )}
            <small>
              {selected && method !== "fixed" && !validGuests
                ? "Enter a guest count to estimate the package total. "
                : ""}
              Estimate only. Final price and advance are confirmed after venue
              approval.
            </small>
          </section>
          <button className="vf-button">
            Pay Advance &amp; Confirm Booking{" "}
            <i className="ri-arrow-right-long-line" aria-hidden="true" />
          </button>
          <p className="venue-booking-note">
            <i className="ri-time-line" aria-hidden="true" /> Your date is
            confirmed after venue approval.
          </p>
        </form>
      )}
    </section>
  );
}

function VenueTeam({ venue }) {
  const { vendor, createdAt } = venue.record;
  const avatar = getImageUrl(vendor?.logo) || venue.image;
  const phone = vendor?.businessPhone?.replace(/[^+0-9]/g, "");
  const digits = phone?.replace(/\D/g, "");
  const whatsapp = digits?.length === 10 ? "91" + digits : digits;
  return (
    <section className="vf-panel venue-team">
      <div className="venue-team-info">
        {avatar && <img src={avatar} alt="" loading="lazy" />}
        <div>
          <h2>Managed by {vendor?.businessName || "the venue team"}</h2>
          <small>Our team is here to help you plan your perfect event.</small>
          {createdAt && (
            <small className="venue-listed-date">
              Listed Date{" "}
              {new Intl.DateTimeFormat("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                timeZone: "Asia/Kolkata",
              })
                .format(new Date(createdAt))
                .replaceAll(" ", "-")}
            </small>
          )}
        </div>
      </div>
      {digits?.length >= 10 && (
        <div className="venue-team-actions">
          <a className="vf-button outline" href={"tel:" + phone}>
            <i className="ri-phone-line" aria-hidden="true" /> Call
          </a>
          <a
            className="vf-button outline"
            href={"https://wa.me/" + whatsapp}
            target="_blank"
            rel="noreferrer"
          >
            <i className="ri-whatsapp-line" aria-hidden="true" /> WhatsApp
          </a>
        </div>
      )}
      <Link
        className="vf-button"
        href={hrefWith("/contact-us", {
          subject: "Request a callback about " + venue.name,
        })}
      >
        <i className="ri-phone-line" aria-hidden="true" /> Request Callback
      </Link>
    </section>
  );
}

function VenueFacts({ venue }) {
  const facts = venueFacts(venue);
  return (
    <div className="venue-facts">
      {facts.map((x, i) => (
        <div key={i}>
          <i className={`ri-${x.icon}`} />
          <span>
            <strong>{x.value}</strong>
            <small>{x.label}</small>
          </span>
        </div>
      ))}
    </div>
  );
}
function ReviewList({ id, summary }) {
  const reviews = usePublicData(`/reviews/public/${id}?limit=6`);
  return (
    <section className="vf-panel venue-reviews">
      <div className="section-title-row">
        <h2>Rating &amp; Reviews</h2>
        <Link href="/bookings">Write a Review</Link>
      </div>
      {summary?.reviewCount > 0 && (
        <div className="review-score">
          <strong>
            {summary.averageRating}
            <span aria-label={`${summary.averageRating} out of 5`}>
              {"★".repeat(Math.round(summary.averageRating))}
              {"☆".repeat(5 - Math.round(summary.averageRating))}
            </span>
          </strong>
          <div>
            <p>Based on {summary.reviewCount} verified reviews</p>
            <dl className="review-category-ratings">
              {[
                ["foodCatering", "Food & Catering"],
                ["decorAmbience", "Decor & Ambiance"],
                ["hospitality", "Hospitality & Service"],
                ["valueForMoney", "Value for Money"],
              ].map(([key, label]) => (
                <div key={key} style={{ display: "contents" }}>
                  <dt>{label}</dt>
                  <dd>{summary.categoryRatings?.[key] ?? "Not rated"}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
      {reviews.loading && <p role="status">Loading reviews…</p>}
      {reviews.error && <p role="alert">Reviews could not load.</p>}
      {!reviews.loading && !reviews.error && !reviews.data?.reviews?.length && (
        <div className="review-empty">
          <i className="ri-chat-heart-line" />
          <h3>Be the first to share your experience</h3>
          <p>Reviews from completed bookings appear here after approval.</p>
        </div>
      )}
      {reviews.data?.reviews?.map((row) => (
        <article className="guest-review" key={row._id}>
          <strong>{row.authorName}</strong>
          {row.publishedAt && <small>{indiaTime(row.publishedAt)}</small>}
          <span>★ {row.rating}</span>
          <h3>{row.title}</h3>
          <details>
            <summary>
              {row.comment.slice(0, 180)}
              {row.comment.length > 180 ? "… Read more" : ""}
            </summary>
            <p>{row.comment}</p>
          </details>
          {row.reply?.text && (
            <blockquote>
              <strong>Venue reply</strong>
              <p>{row.reply.text}</p>
            </blockquote>
          )}
        </article>
      ))}
    </section>
  );
}

export default function VenueDetailsClient({ id, tour = false }) {
  const resource = usePublicData(`/venue/public/${encodeURIComponent(id)}`);
  const venue = resource.data ? mapVenueDetails(resource.data) : null;
  const nearby = usePublicData(
    !tour && venue?.city
      ? hrefWith("/venue/public", { city: venue.city, limit: 5 })
      : null,
  );
  if (!venue)
    return (
      <>
        <Header variant="detail" />
        <main className="container home-sections">
          {resource.loading ? (
            <p role="status">Loading venue…</p>
          ) : (
            <div className="empty-state">
              <p>
                {resource.error?.status === 404
                  ? "This venue is unavailable."
                  : resource.error?.message || "This venue is unavailable."}
              </p>
              <Link href="/venues">Browse venues</Link>
            </div>
          )}
        </main>
        <Footer />
      </>
    );
  const data = venue.record;
  const policy = data.bookingPolicies || {};
  const rawThings = [
    ...(data.thingsToKnow || []).map((item) => [item.key, item.value]),
    ["Cancellation Policy", policy.cancellationPolicy],
    ["Booking Policy", policy.paymentTerms],
    [
      "Parking",
      data.displayDetails?.parkingCapacity != null
        ? `${data.displayDetails.parkingCapacity} cars`
        : "",
    ],
    [
      "Outside Alcohol",
      typeof data.displayPolicies?.outsideAlcoholAllowed === "boolean"
        ? data.displayPolicies.outsideAlcoholAllowed
          ? "Allowed"
          : "Not permitted"
        : "",
    ],
    [
      "Music Timing",
      displayPolicies(data).find((x) => x.text.startsWith("Music"))?.text ||
        policy.noiseRestriction,
    ],
    [
      "Alcohol Policy",
      displayPolicies(data).find((x) => x.text.startsWith("Alcohol"))?.text,
    ],
    ["Check-in", policy.checkInTime],
    ["Check-out", policy.checkOutTime],
    [
      "Outside food",
      typeof policy.outsideFoodAllowed === "boolean"
        ? policy.outsideFoodAllowed
          ? "Allowed"
          : "Not allowed"
        : "",
    ],
    [
      "Alcohol",
      typeof policy.alcoholAllowed === "boolean"
        ? policy.alcoholAllowed
          ? "Allowed"
          : "Not allowed"
        : "",
    ],
  ].filter(([, value]) => value);
  const byPolicy = new Map(
    rawThings.map(([key, value]) => [
      key === "Alcohol" ? "Alcohol Policy" : key,
      value,
    ]),
  );
  const alcoholText = displayPolicies(data).find((x) =>
    x.text.startsWith("Alcohol"),
  )?.text;
  if (alcoholText) byPolicy.set("Alcohol Policy", alcoholText);
  const order = [
    "Booking Policy",
    "Cancellation Policy",
    "Music Timing",
    "Parking",
    "Alcohol Policy",
  ];
  const things = [
    ...order
      .filter((key) => byPolicy.has(key))
      .map((key) => [key, byPolicy.get(key)]),
    ...Array.from(byPolicy).filter(([key]) => !order.includes(key)),
  ];
  const savedPolicies = [
    ...new Set(
      [
        ...(data.policies || []),
        typeof policy.outsideFoodAllowed === "boolean"
          ? "Outside catering " +
            (policy.outsideFoodAllowed ? "allowed" : "not allowed")
          : "",
        typeof policy.alcoholAllowed === "boolean"
          ? "Alcohol " + (policy.alcoholAllowed ? "allowed" : "not allowed")
          : "",
        policy.noiseRestriction,
      ].filter(Boolean),
    ),
  ];
  const structuredPolicies = displayPolicies(data),
    dp = data.displayPolicies || {};
  const legacyPolicies = savedPolicies.filter(
    (text) =>
      !(
        typeof dp.outsideDecorAllowed === "boolean" &&
        /outside decor/i.test(text)
      ) &&
      !(typeof dp.alcoholAllowed === "boolean" && /^alcohol /i.test(text)) &&
      !(
        typeof dp.outsideCateringAllowed === "boolean" &&
        /outside catering/i.test(text)
      ) &&
      !(typeof dp.musicAllowed === "boolean" && /music/i.test(text)),
  );
  const policies = [
    ...structuredPolicies,
    ...legacyPolicies.map((text) => ({ text, icon: amenityIcon(text) })),
  ];
  const similar = (nearby.data?.venues || [])
    .filter((item) => item._id !== venue.id)
    .slice(0, 4)
    .map(mapVenueCard);
  return (
    <>
      <Header variant="detail" />
      <main className="container venue-detail">
        <nav className="breadcrumb-text" aria-label="Breadcrumb">
          <Link href="/">Home</Link> › <Link href="/venues">Venues</Link> ›{" "}
          {venue.record.state && (
            <>
              <Link href={hrefWith("/venues", { search: venue.record.state })}>
                {venue.record.state}
              </Link>{" "}
              ›{" "}
            </>
          )}
          {venue.city && (
            <>
              <Link href={hrefWith("/venues", { city: venue.city })}>
                {venue.city}
              </Link>{" "}
              ›{" "}
            </>
          )}
          {tour ? (
            <>
              <Link href={venue.href}>{venue.name}</Link> › Photos
            </>
          ) : (
            venue.name
          )}
        </nav>
        <div className="venue-detail-head">
          <div>
            <h1>{tour ? "Photo Tour" : venue.name}</h1>
            <p>
              {tour ? (
                venue.name
              ) : (
                <>
                  {venue.rating
                    ? `★ ${venue.rating} (${venue.reviews} reviews) · `
                    : ""}
                  {venue.location} · {venue.category}
                </>
              )}
            </p>
          </div>
          <VenueActions venue={venue} />
        </div>
        <DetailsGallery venue={venue} tour={tour} />
        {!tour && (
          <>
            <VenueFacts venue={venue} />
            <div className="venue-detail-layout">
              <div>
                <section className="vf-panel venue-overview">
                  <h2>Overview</h2>
                  <RichText
                    value={
                      data.shortDescription ||
                      data.overview ||
                      "Contact the venue for more details."
                    }
                  />
                  {data.overview &&
                    data.shortDescription &&
                    data.overview !== data.shortDescription && (
                      <RichText value={data.overview} />
                    )}
                  {data.overviewFeatures?.length > 0 && (
                    <div className="highlight-grid overview-features">
                      {data.overviewFeatures.map((item) => (
                        <div key={item}>
                          <i className={"ri-" + displayIcon(item)} />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
                {data.venueHighlights?.length > 0 && (
                  <section className="vf-panel venue-highlights">
                    <h2>Venue Highlights</h2>
                    <div className="highlight-grid">
                      {data.venueHighlights.map((item, i) => (
                        <div key={i}>
                          <i className={`ri-${displayIcon(item)}`} />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
                {data.amenitiesAndServices?.length > 0 && (
                  <section className="vf-panel">
                    <h2>Amenities &amp; Services</h2>
                    <ul className="venue-amenities-grid">
                      {data.amenitiesAndServices.map((item, i) => (
                        <li key={i}>
                          <i className={`ri-${amenityIcon(item)}`} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {policies.length > 0 && (
                  <section className="vf-panel">
                    <h2>Policies &amp; Important Information</h2>
                    <ul className="venue-amenities-grid venue-policies-grid">
                      {policies.map((item) => (
                        <li key={item.text}>
                          <i className={"ri-" + item.icon} />
                          <span>{item.text}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                <section className="vf-panel venue-offerings">
                  {data.spaces?.length > 0 && (
                    <>
                      <h3>Event spaces</h3>
                      <div className="feature-tags">
                        {data.spaces.map((space) => (
                          <span key={space._id}>
                            <i className="ri-building-line" /> {space.name}
                            {space.seatingCapacity
                              ? ` · ${space.seatingCapacity} seated`
                              : ""}
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                  {data.packages?.length > 0 && (
                    <>
                      <h3>Packages</h3>
                      <div className="feature-tags">
                        {data.packages.map((item) => (
                          <span key={item._id}>
                            <i className="ri-price-tag-3-line" /> {item.name} ·{" "}
                            {packageRate(data, item)}
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                </section>
                <ReviewList id={venue.id} summary={data.reviewSummary} />
                <section className="vf-panel detail-map">
                  <h2>Where you’ll be</h2>
                  <p>{data.location || venue.location}</p>
                  <ListingMap items={[venue]} />
                  <small>
                    Only the published venue location is shown. Confirm arrival
                    details with the venue after booking.
                  </small>
                </section>
              </div>
              <aside>
                <VenueBookingCard key={venue.id} venue={venue} />
                <BookingBenefits />
                <VenueTeam venue={venue} />
                {things.length > 0 && (
                  <section className="vf-panel venue-things-to-know">
                    <h2>Things to know</h2>
                    <dl className="venue-policies">
                      {things.map(([name, text], index) => (
                        <div key={index}>
                          <dt>{name}</dt>
                          <dd>{text}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                )}
              </aside>
            </div>
            <VenueSection
              title="Similar venues nearby"
              venues={similar}
              viewAllHref={hrefWith("/venues", { city: venue.city })}
            />
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
