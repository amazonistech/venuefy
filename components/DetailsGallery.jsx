import Link from "next/link";
import ResponsiveImage from "./ResponsiveImage";
import RichText from "./RichText";
function Media({ item, alt = "", controls = false }) {
  return item.kind === "video" ? (
    <video
      src={item.src}
      controls={controls}
      preload="metadata"
      aria-label={item.caption || alt}
    />
  ) : (
    <ResponsiveImage
      src={item.src}
      alt={item.caption || alt}
      sizes="(max-width: 767px) 100vw, 900px"
      loading="lazy"
    />
  );
}
export default function DetailsGallery({ venue, tour = false }) {
  const items = venue.media || [];
  if (!items.length)
    return (
      <p className="empty-state">
        Photos will appear when the venue adds them.
      </p>
    );
  if (tour) {
    const covered = new Set(
        venue.sections.flatMap((section) =>
          section.items.map((item) => item.src),
        ),
      ),
      others = items.filter((item) => !covered.has(item.src));
    const sections = [
      ...venue.sections,
      ...(others.length
        ? [{ title: venue.name + " gallery", items: others }]
        : []),
    ];
    return (
      <>
        <div className="photo-strip photo-tour-strip">
          {items.slice(0, 5).map((item) => (
            <div className="photo-static" key={item.src}>
              <Media item={item} />
            </div>
          ))}
        </div>
        <div className="photo-sections">
          {sections.map((section, i) => (
            <section key={section.title + i}>
              <h2>{section.title}</h2>
              <RichText value={section.description} />
              <div
                className={`photo-mosaic ${i === 0 && section.items.length >= 3 ? "featured-photo-grid" : i > 0 ? "wide-first-photo-grid" : ""}`}
              >
                {section.items.map((item, j) => (
                  <figure className="photo-static" key={item.src + j}>
                    <Media item={item} controls alt={section.title} />
                    {item.caption && <figcaption>{item.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </section>
          ))}
        </div>
      </>
    );
  }
  return (
    <div className={`venue-mosaic count-${Math.min(items.length, 5)}`}>
      {items.slice(0, 5).map((item, i) => (
        <Link
          className="photo-trigger"
          href={venue.href + "/photos"}
          key={item.src}
          aria-label={`View venue photos ${i + 1}`}
        >
          <Media item={item} />
        </Link>
      ))}
      {venue.premium && <span className="gallery-featured">Featured</span>}
      <Link className="all-photos" href={venue.href + "/photos"}>
        View All
      </Link>
    </div>
  );
}
