"use client";

import Link from "next/link";
import Header from "./Header";
import SearchBar from "./SearchBar";
import VenueTypeStrip from "./VenueTypeStrip";
import VenueSection from "./VenueSection";
import CitySection from "./CitySection";
import ServiceSection from "./ServiceSection";
import { useState } from "react";
import Footer from "./Footer";
import usePublicData from "./usePublicData";
import { hrefWith } from "../lib/publicApi";
import { getImageUrl, mapServiceCard, mapVenueCard } from "../lib/venueMapper";

export default function HomePageClient() {
  const [locationsOpen, setLocationsOpen] = useState(false);
  const [serviceCategory, setServiceCategory] = useState("");
  const services = usePublicData(
    hrefWith("/services/public", { limit: 8, category: serviceCategory }),
  );
  const serviceCategories = usePublicData(
    "/service-categories/public?limit=30",
  );
  const venues = usePublicData("/venue/public?limit=24");
  const cities = usePublicData("/cities/public?limit=18");
  const categories = usePublicData("/venue-categories/public?limit=30");
  const cards = (venues.data?.venues || []).map(mapVenueCard);
  const cityCards = (cities.data?.cities || []).map((city) => ({
    name: city.name,
    city: city.name,
    image: getImageUrl(city.pic),
    count: `${city.venueCount ?? 0} Venues`,
    venueCount: city.venueCount,
    href: hrefWith("/venues", { city: city.name }),
  }));
  const types = [
    ...(categories.data?.categories || categories.data?.venueCategories || []),
  ].sort((a, b) => {
    const order = [
      /destination/i,
      /banq|benq/i,
      /farm/i,
      /hotel/i,
      /resort/i,
      /lawn/i,
    ];
    const index = (x) => {
      const i = order.findIndex((re) => re.test(x.name));
      return i < 0 ? 99 : i;
    };
    return (a.sortOrder || 0) - (b.sortOrder || 0) || index(a) - index(b);
  });
  const destination = types.filter((item) =>
    /destination|resort|palace|farmhouse|outdoor|beach|mountain/i.test(
      item.name,
    ),
  );
  const destinationNames = new Set(destination.map((item) => item.name));
  const destinationVenues = cards.filter((item) =>
    destinationNames.has(item.category),
  );
  const premium = cards.filter((item) => item.premium);
  const firstCity = cityCards[0]?.name;
  const popular = usePublicData(
    firstCity
      ? hrefWith("/venue/public", { city: firstCity, limit: 24 })
      : null,
  );
  const popularCards = (popular.data?.venues || []).map(mapVenueCard);
  return (
    <>
      <Header variant="home" />
      <main>
        <section className="site-hero">
          <div className="container hero-content">
            <h1>
              Find the perfect
              <br /> venue for your <em>celebration</em>
            </h1>
            <p>
              Discover venues for weddings, parties, corporate events and more.
            </p>
            <SearchBar />
            <div className="hero-cities" aria-label="Popular locations">
              {cityCards.slice(0, 6).map(({ name, href }) => (
                <Link href={href} key={name}>
                  {name}
                </Link>
              ))}
              <div
                className="city-picker"
                onKeyDown={(e) => {
                  if (e.key === "Escape") setLocationsOpen(false);
                }}
              >
                <button
                  type="button"
                  className="city-picker-toggle"
                  aria-expanded={locationsOpen}
                  onClick={() => setLocationsOpen(!locationsOpen)}
                >
                  All locations <i className="ri-arrow-down-s-line" />
                </button>
                {locationsOpen && (
                  <nav className="all-city-options" aria-label="All locations">
                    {cityCards.map((c) => (
                      <Link key={c.name} href={c.href}>
                        {c.name}
                      </Link>
                    ))}
                    <Link href="/venues">Browse all locations</Link>
                  </nav>
                )}
              </div>
            </div>
          </div>
        </section>
        <div className="container home-sections">
          <section>
            <h2>Explore by Venue type</h2>
            <VenueTypeStrip
              action={
                <Link
                  className="instant-booking"
                  href="/contact-us?subject=Instant%20Booking"
                >
                  <i className="ri-flashlight-fill" /> Instant Booking
                </Link>
              }
            >
              <Link
                className="outline-chip active-chip"
                href="/venues#catalog-filters"
              >
                <i className="ri-equalizer-line" /> Filter
              </Link>
              {types.map((item) => (
                <Link
                  className="outline-chip"
                  key={item._id}
                  href={hrefWith("/venues", { category: item._id })}
                >
                  <i
                    className={
                      item.icon && /^ri-[a-z0-9-]+$/.test(item.icon)
                        ? item.icon
                        : /destination/i.test(item.name)
                          ? "ri-plane-fill"
                          : /banq|benq/i.test(item.name)
                            ? "ri-bank-line"
                            : /farm/i.test(item.name)
                              ? "ri-tree-line"
                              : /resort/i.test(item.name)
                                ? "ri-tree-fill"
                                : /lawn/i.test(item.name)
                                  ? "ri-leaf-line"
                                  : /corporate/i.test(item.name)
                                    ? "ri-briefcase-line"
                                    : "ri-building-line"
                    }
                  />{" "}
                  {item.name}
                </Link>
              ))}
            </VenueTypeStrip>
          </section>
          {venues.loading && (
            <p role="status" className="api-status">
              Loading venues…
            </p>
          )}
          {venues.error && (
            <p className="api-status error-status">{venues.error.message}</p>
          )}
          {!venues.loading && !venues.error && !cards.length && (
            <p className="empty-state">
              Venue listings will appear here as they’re published.
            </p>
          )}
          <VenueSection
            title="Top Location Near You"
            subtitle="Handpicked Venue in your city"
            venues={cards.slice(0, 24)}
            viewAllHref="/venues"
          />
          <VenueSection
            title="Destination Wedding in India"
            subtitle="From Royal Palace to serene beaches"
            venues={destinationVenues.slice(0, 24)}
            viewAllHref="/venues?eventType=wedding"
          />
          <VenueSection
            title="Premium Venue"
            subtitle="Your most important special moment"
            venues={premium.slice(0, 24)}
            viewAllHref="/venues"
          />
          {firstCity && (
            <VenueSection
              title="Popular in Your City"
              subtitle="Handpicked Venue in your city"
              venues={popularCards}
              viewAllHref={hrefWith("/venues", { city: firstCity })}
            />
          )}
          <CitySection
            title="Explore City"
            subtitle="Discovery Venue across India"
            cards={cityCards.slice(0, 5)}
          />
          <CitySection
            title="Destination Wedding"
            subtitle="Explore venues by the setting you love"
            cards={[
              "Mountain Weddings",
              "Beach Weddings",
              "Palace Weddings",
              "Island Weddings",
              "Forest & Nature",
            ].map((name) => {
              const category = types.find((x) =>
                x.name.toLowerCase().includes(name.split(" ")[0].toLowerCase()),
              );
              return {
                name,
                count: "Explore",
                image:
                  "/images/figma/" +
                  {
                    "Mountain Weddings": "mountain",
                    "Beach Weddings": "beach",
                    "Palace Weddings": "palace",
                    "Island Weddings": "island",
                    "Forest & Nature": "forest",
                  }[name] +
                  ".png",
                href: hrefWith(
                  "/venues",
                  category
                    ? { category: category._id }
                    : { search: name.replace(" Weddings", "") },
                ),
              };
            })}
          />
          <ServiceSection
            services={(services.data?.services || []).map(mapServiceCard)}
            categories={
              serviceCategories.data?.categories ||
              serviceCategories.data?.serviceCategories ||
              []
            }
            selectedCategory={serviceCategory}
            onCategoryChange={setServiceCategory}
            loading={services.loading}
            error={services.error?.message}
          />
          <section className="wedding-campaign">
            <span className="vf-kicker">Plan your wedding</span>
            <h2 className="campaign-headline">
              A setting worthy of your story
            </h2>
            <Link className="vf-button" href="/venues?eventType=wedding">
              Explore wedding venues <i className="ri-arrow-right-long-line" />
            </Link>
          </section>
        </div>
      </main>
      <Footer locations={cityCards} />
    </>
  );
}
