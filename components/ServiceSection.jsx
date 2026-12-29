import Link from "next/link";
import ResponsiveImage from "./ResponsiveImage";
import { getImageUrl } from "../lib/venueMapper";
import ServiceCard from "./ServiceCard";

export default function ServiceSection({
  homepage = false,
  services = [],
  categories = [],
  selectedCategory = "",
  onCategoryChange,
  loading,
  error,
}) {
  const master =
    categories.find((c) => c._id === selectedCategory) || categories[0];
  return (
    <section className="service-section" id="services">
      <div className="section-title-row">
        <div>
          <h2>Wedding Services</h2>
          <p>Explore services listed by Venuefy partners</p>
        </div>
        <Link href="/services">
          Explore services{" "}
          <i className="ri-arrow-right-long-line" aria-hidden="true" />
        </Link>
      </div>
      {categories.length > 0 && (
        <div
          className="service-category-chips"
          aria-label="Filter services by category"
        >
          <button
            type="button"
            className={!selectedCategory ? "active" : ""}
            aria-pressed={!selectedCategory}
            onClick={() => onCategoryChange("")}
          >
            All services
          </button>
          {categories.map((category) => (
            <button
              type="button"
              key={category._id}
              className={selectedCategory === category._id ? "active" : ""}
              aria-pressed={selectedCategory === category._id}
              onClick={() => onCategoryChange(category._id)}
            >
              {category.name}
            </button>
          ))}
        </div>
      )}
      {loading && <p className="api-status">Loading services...</p>}
      {error && <p className="api-status error-status">{error}</p>}
      {!loading && !services.length && !error && (
        <div className="empty-state">No active services are available yet.</div>
      )}
      {categories.length > 0 && (
        <Link
          className="service-master-card"
          href={
            selectedCategory
              ? `/services/list?category=${selectedCategory}`
              : "/services"
          }
        >
          <ResponsiveImage
            fill
            src={
              getImageUrl(master?.image) || "/images/figma/service-couple.png"
            }
            alt=""
          />
          <span className="responsive-service-shade" aria-hidden="true" />
          <strong>
            {categories.find((c) => c._id === selectedCategory)?.name ||
              "Wedding Services"}
          </strong>
          <span>
            Explore <i className="ri-arrow-right-long-line" />
          </span>
        </Link>
      )}
      {services.length > 0 && (
        <div className="service-grid">
          {[...new Map(services.map((item) => [item.id, item])).values()]
            .slice(0, 10)
            .map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                homepage={homepage}
              />
            ))}
        </div>
      )}
    </section>
  );
}
