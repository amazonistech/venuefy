"use client";
import Link from "next/link";
import usePublicData from "./usePublicData";
import { hrefWith } from "../lib/publicApi";
function Count({ card }) {
  const resource = usePublicData(
    card.city && card.venueCount == null
      ? hrefWith("/venue/public", { city: card.city, limit: 1 })
      : null,
  );
  return (
    <>
      {card.venueCount != null
        ? `${card.venueCount} Venues`
        : resource.data?.pagination?.totalRecords != null
          ? `${resource.data.pagination.totalRecords} Venues`
          : card.count}{" "}
      <i className="ri-arrow-right-long-line" aria-hidden="true" />
    </>
  );
}

export default function CitySection({
  title,
  subtitle,
  cards = [],
  variant = "",
}) {
  if (!cards.length) return null;
  return (
    <section
      className={`city-section ${variant === "destination" ? "destination-settings" : ""}`}
    >
      <div className="section-title-row">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
      </div>
      <div className="city-grid">
        {cards.map((card) => {
          const content = (
            <div className="city-card-content">
              <strong>{card.name}</strong>
              <small>
                <Count card={card} />
              </small>
            </div>
          );
          return card.href ? (
            <Link
              className="city-card"
              href={card.href}
              key={card.name}
              style={
                card.image
                  ? {
                      backgroundImage: `linear-gradient(0deg,rgba(22,45,83,.9),transparent 65%),url("${card.image}")`,
                    }
                  : undefined
              }
            >
              {content}
            </Link>
          ) : (
            <article
              className="city-card"
              key={card.name}
              style={
                card.image
                  ? {
                      backgroundImage: `linear-gradient(0deg,rgba(22,45,83,.9),transparent 65%),url("${card.image}")`,
                    }
                  : undefined
              }
            >
              {content}
            </article>
          );
        })}
      </div>
    </section>
  );
}
