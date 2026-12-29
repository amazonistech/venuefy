"use client";
import Link from "next/link";
import CardCarousel from "./CardCarousel";
import VenueBadge from "./VenueBadge";
import { toggleSaved, useSaved } from "./useSaved";
export default function ServiceCard({ service, homepage = false }) {
  const selected = useSaved().shortlist?.some((x) => x.id === service.id);
  const href =
    service.href || `/services/${encodeURIComponent(service.id)}/book`;
  return (
    <article className="service-card">
      <div className="service-card-image">
        <CardCarousel
          images={
            service.images || (service.imageUrl ? [service.imageUrl] : [])
          }
          href={href}
          name={service.name}
        />
        <div className="venue-badges service-badges">
          {homepage ? (service.founderPartner && <VenueBadge venue={{founderPartner:true}} />) : <VenueBadge venue={service} />}
        </div>
        <button
          className="favorite"
          type="button"
          aria-pressed={!!selected}
          aria-label={`${selected ? "Remove from shortlist" : "Shortlist"} ${service.name}`}
          onClick={() => toggleSaved("shortlist", service)}
        >
          <i
            className={
              selected ? "ri-poker-hearts-fill" : "ri-poker-hearts-line"
            }
          />
        </button>
      </div>
      <div className="service-card-body">
        <div className="service-category-label">
          {service.categoryName || "Wedding service"}
        </div>
        <div className="card-title">
          <h3>
            <Link href={href}>{service.name}</Link>
          </h3>
          {service.rating > 0 && <span>★ {service.rating}</span>}
        </div>
        <p>
          <i className="ri-map-pin-line" />{" "}
          {service.location || "Location on request"}
        </p>
        {service.distanceKm != null && (
          <small>
            {service.distanceKm} km from{" "}
            {service.distanceReference || "selected location"}
          </small>
        )}
        <strong>
          From {service.price} <small>/ event</small>
        </strong>
        <Link className="service-card-link" href={href}>
          Request booking <i className="ri-arrow-right-long-line" />
        </Link>
      </div>
    </article>
  );
}
