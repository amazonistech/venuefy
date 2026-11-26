"use client";
import Link from "next/link";
import Header from "./Header";
import Footer from "./Footer";
import SearchBar from "./SearchBar";
import ServiceCard from "./ServiceCard";
import usePublicData from "./usePublicData";
import { hrefWith } from "../lib/publicApi";
import { getImageUrl, mapServiceCard } from "../lib/venueMapper";
const order = [
  [/photo/i, "Photography", "camera-line"],
  [/decor/i, "Decor", "flower-line"],
  [/cater/i, "Catering", "restaurant-line"],
  [/makeup|styling/i, "Makeup", "brush-line"],
  [/mehndi/i, "Mehndi", "hand-heart-line"],
  [/entertain|dj|music/i, "Entertainment", "music-2-line"],
  [/plann|coordina/i, "Planning & Coordination", "calendar-check-line"],
];
function presentation(c) {
  const x = order.find(([re]) => re.test(c.name));
  return {
    label: c.displayName || x?.[1] || c.name,
    icon:
      String(c.icon || c.iconTag || "").match(
        /(?:^|\s)(?:ri-)?([a-z0-9-]+-(?:line|fill))(?:$|\s)/,
      )?.[1] ||
      x?.[2] ||
      "sparkling-line",
    sort: c.displayOrder ?? (x ? order.indexOf(x) : 99),
  };
}
function CategoryRow({ category }) {
  const data = usePublicData(
    hrefWith("/services/public", { category: category._id, limit: 6 }),
  );
  const cards = (data.data?.services || []).map(mapServiceCard);
  return (
    <section className="service-row">
      <div className="section-title-row">
        <div>
          <h2>{presentation(category).label}</h2>
          <p>
            {category.subtitle ||
              "Capture your most precious moment with top photography"}
          </p>
        </div>
        <Link href={hrefWith("/services/list", { category: category._id })}>
          View all <i className="ri-arrow-right-long-line" />
        </Link>
      </div>
      {data.loading && <p role="status">Loading services…</p>}
      {data.error && <p role="alert">Could not load this category.</p>}
      <div className="service-preview-grid">
        {cards.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>
      {!data.loading && !data.error && !cards.length && (
        <p className="category-empty">
          Listings in this category are coming soon.
        </p>
      )}
    </section>
  );
}
export default function ServicesHome() {
  const data = usePublicData("/service-categories/public?limit=100");
  const choices = [
    ...(data.data?.categories || data.data?.serviceCategories || []),
  ].sort(
    (a, b) =>
      (a.sortOrder || 0) - (b.sortOrder || 0) ||
      presentation(a).sort - presentation(b).sort,
  );
  return (
    <>
      <Header />
      <div className="container service-finder">
        <SearchBar service categories={choices} />
      </div>
      <section className="service-banner">
        <div className="container">
          <span className="vf-kicker">
            Trust expert. Unforgettable moments.
          </span>
          <h1>Services in Noida District</h1>
          <p>
            Discovery and book the best wedding &amp; event services, all in one
            place.
          </p>
        </div>
      </section>
      <main className="container home-sections services-home">
        <div className="type-chips">
          <Link className="outline-chip" href="/services/list#catalog-filters">
            <i className="ri-equalizer-line" /> Filter
          </Link>
          {choices.map((c) => (
            <Link
              className="outline-chip"
              key={c._id}
              href={hrefWith("/services/list", { category: c._id })}
            >
              {c.iconImage ? (
                <img
                  className="service-category-icon"
                  src={getImageUrl(c.iconImage)}
                  alt=""
                />
              ) : (
                <i className={`ri-${presentation(c).icon}`} />
              )}
              {presentation(c).label}
            </Link>
          ))}
          <Link
            className="instant-booking"
            href="/contact-us?subject=Service%20Booking"
          >
            <i className="ri-flashlight-fill" /> Instant Booking
          </Link>
        </div>
        {data.loading && <p role="status">Loading services…</p>}
        {data.error && <p role="alert">{data.error.message}</p>}
        {choices.map((category) => (
          <CategoryRow key={category._id} category={category} />
        ))}
        <Link className="explore-more-services" href="/services/list">
          EXPLORE MORE SERVICES <i className="ri-arrow-down-s-line" />
        </Link>
      </main>
      <Footer />
    </>
  );
}
