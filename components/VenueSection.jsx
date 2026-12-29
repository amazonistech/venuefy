import Link from "next/link";
import VenueCard from "./VenueCard";

export default function VenueSection({
  homepage = false,
  title,
  subtitle,
  venues = [],
  limit = 24,
  viewAllHref = "/#venue-results",
}) {
  if (!venues.length) return null;
  return (
    <section
      className={`venue-section ${limit === 5 ? "five-card-section" : ""}`}
    >
      <div className="section-title-row">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        <Link href={viewAllHref}>
          View all <i className="ri-arrow-right-long-line" aria-hidden="true" />
        </Link>
      </div>
      <div className="venue-grid">
        {venues.slice(0, limit).map((venue) => (
          <VenueCard
            key={venue.id || venue.slug || venue.name}
            venue={venue}
            imageSlider
            homepage={homepage}
          />
        ))}
      </div>
    </section>
  );
}
