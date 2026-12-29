import HomepageFooterExplore from "./HomepageFooterExplore";
import { supportContacts } from "../lib/supportContacts";
import Link from "next/link";
import { PublishedPolicyLinks } from "./PublishedPolicy";
import { company } from "../lib/company";
import { partnerPortal, hrefWith } from "../lib/publicApi";

const places = [
  ["Delhi NCR", "Wedding venue", "Delhi"],
  ["Goa", "Beach wedding venue"],
  ["Banglore", "Corporate event spaces", "Bengaluru"],
  ["Pune", "Party venue"],
  ["Shimla", "Hilltop venue"],
  ["Shillong", "Mountain & Nature Weddings"],
  ["Jaipur", "Destination Wedding"],
  ["Udaipur", "Royal palace weddings"],
  ["Chandigarh", "Engagement venue"],
  ["Ahmedabad", "Event space"],
  ["Varanasi", "Spiritual gathering"],
  ["Lonavala", "weekend gateway"],
  ["Jim Corbet", "Resorts with nature", "Jim Corbett"],
  ["Mumbai", "Luxury banquet halls"],
  ["Kolkata", "Traditional wedding halls"],
  ["Jodhpur", "Fort wedding"],
  ["Rishikesh", "Resorts and retreats"],
];
const venueTypes = [
  "Banquet Halls",
  "Farmhouses",
  "Wedding Lawns",
  "Hotels",
  "Resorts",
  "Party Venue",
];
const legal = [
  ["About Us", "/about-us"],
  ["Contact Us", "/contact-us"],
  ["Company Details", "/company-details"],
  ["Term & Conditions", "/terms-and-conditions"],
  ["Privacy Policy", "/privacy-policy"],
  ["Refund & Cancellation Policy", "/cancellation-refund-policy"],
  ["Refund Policy", "/refund-policy"],
  ["Cookies Policy", "/cookie-policy"],
];
const socials = [
  ["LinkedIn", "linkedin", "https://linkedin.com/company/venuefy-official"],
  ["Instagram", "instagram", "https://instagram.com/venuefy.in"],
  ["X (Twitter)", "twitter-x", "https://x.com/venuefyofficial"],
  ["Pinterest", "pinterest", "https://in.pinterest.com/Venuefy"],
  ["YouTube", "youtube", "https://youtube.com/@venuefy"],
  ["Threads", "threads", "https://threads.com/@venuefy.in"],
  ["Facebook", "facebook", "https://facebook.com/venuefy.in"],
  ["WhatsApp", "whatsapp", "https://wa.me/919311494766"],
];

export default function Footer({homepage=false,locations=[],categories=[]}) {
  const cities = places.map(([name, subtitle, search]) => ({
    name,
    subtitle,
    href: hrefWith("/venues", { search: search || name }),
  }));
  return (
    <footer className="footer vf-footer">
      <div className="container">
        {homepage ? <HomepageFooterExplore places={places} locations={locations} categories={categories} /> : <section className="footer-explore">
          <h2>Explore Popular Venue & Location</h2>
          <div className="footer-top-links">
            <Link href="/venues">Popular</Link>
            {[
              "Destination Venue",
              "Wedding Venue",
              "Banquet Hall",
              "Resorts",
              "Farmhouse",
              "Rooftops",
              "Corporate Events",
              "Others",
            ].map((name) => (
              <Link key={name} href={hrefWith("/venues", { search: name })}>
                {name}
              </Link>
            ))}
          </div>
          <div className="footer-city-grid">
            {cities.map(({ name, href, subtitle }) => (
              <Link key={name} href={href}>
                {name}
                <small>{subtitle}</small>
              </Link>
            ))}
            <Link className="footer-show-more" href="/venues">
              Show more <i className="ri-arrow-down-s-line" />
            </Link>
          </div>
        </section>}
        <div className="footer-links">
          <div className="footer-brand">
            <Link href="/">
              <img
                src="/images/brand/logo-gold.svg"
                height={74}
                alt="Venuefy™"
              />
            </Link>
            <p>
              Discover and book verified venue for wedding, parties, corporate
              events and more across India.
            </p>
            <small className="follow-label">Follow Us</small>
            <div className="socials">
              {socials.map(([title, icon, href]) => (
                <a
                  key={title}
                  href={href}
                  aria-label={title}
                  target="_blank"
                  rel="noreferrer"
                >
                  <i
                    className={`ri-${icon}-${["facebook", "youtube", "linkedin"].includes(icon) ? "fill" : "line"}`}
                  />
                </a>
              ))}
            </div>
            <small>Customer Care</small>
            <div className="footer-contact-row">
              <a href={`tel:${supportContacts.customer.tel}`}>
                <i className="ri-phone-line" aria-hidden="true" />{" "}
                {supportContacts.customer.phone}
              </a>
              <a href={`mailto:${company.support}`}>
                <i className="ri-mail-line" aria-hidden="true" />{" "}
                {company.support}
              </a>
            </div>
            <small className="app-coming">
              Coming Soon — Download the Venuefy App
            </small>
            <div className="app-badges">
              <a
                href="https://apps.apple.com/"
                target="_blank"
                rel="noreferrer"
              >
                <img src="/images/app-store-badge.svg" alt="App Store" />
              </a>
              <a
                className="google-play-badge"
                href="https://play.google.com/store"
                target="_blank"
                rel="noreferrer"
              >
                <img src="/images/google-play-badge.png" alt="Google Play" />
              </a>
            </div>
          </div>
          <div className="footer-col">
            <h3>Find Venues</h3>
            <Link href="/venues?eventType=wedding">Wedding Venue</Link>
            {venueTypes.map((item) => (
              <Link href={hrefWith("/venues", { type: item })} key={item}>
                {item}
              </Link>
            ))}
          </div>
          <div className="footer-col">
            <h3>
              For Venue Owners <small className="free-pill">Free</small>
            </h3>
            <a href={partnerPortal}>List Your Venue</a>
            <a href={partnerPortal}>Manage Your Venue</a>
            <a href={partnerPortal}>
              Partner Login <i className="ri-login-box-line" />
            </a>
            <a href={partnerPortal}>Free Venue Management Tools</a>
            <Link href="/contact-us">Venue Owner Support</Link>
          </div>
          <div className="footer-col">
            <h3>Company &amp; Legal</h3>
            <PublishedPolicyLinks links={legal} />
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Venuefy™. All Rights Reserved. Owned
            &amp; operated by <a href={company.url}>{company.name}</a>
          </span>
          <span>
            <Link href="/privacy-policy">Privacy</Link> ·{" "}
            <Link href="/terms-and-conditions">Terms</Link> ·{" "}
            <Link href="/company-details">Company Details</Link>{" "}
            <span className="footer-language">🇮🇳 English (IN)</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
