import Link from "next/link";
import VenueCard from "./VenueCard";

export default function VenueSection({
  title,
  subtitle,
  venues = [],
  viewAllHref = "/#venue-results",
}) {
  if (!venues.length) return null;
  return (
    <section className="venue-section">
      <div className="section-title-row">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        <Link href={viewAllHref}>
          View more{" "}
          <i className="ri-arrow-right-long-line" aria-hidden="true" />
        </Link>
      </div>
      <div className="venue-grid">
        {venues.slice(0, 24).map((venue) => (
          <VenueCard
            key={venue.id || venue.slug || venue.name}
            venue={venue}
            imageSlider
          />
        ))}
      </div>
    </section>
  );
}
