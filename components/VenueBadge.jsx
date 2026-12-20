const assets = "/images/figma/landing-exact/";
const badges = [
  ["founderPartner", "Founder Partner", "338a6cd5b0723aff.svg", "founder"],
  ["sponsored", "Sponsor", "24c2b4c7cad26fa2.svg", "sponsor"],
  ["guestFavourite", "Guest Favourite", "c137e45bf98f9c7c.svg", "favourite"],
  ["premium", "Premium", "4001e14175e564e2.svg", "premium"],
  ["verified", "Verified", "7d6b6a658ded61fc.svg", "verified"],
];
export default function VenueBadge({ venue }) {
  const badge = badges.find(([field]) => venue[field]);
  if (!badge) return null;
  const [, text, icon, kind] = badge;
  return (
    <span className={`venue-design-badge badge-${kind}`}>
      <span className="badge-icon">
        <img src={assets + icon} alt="" />
      </span>
      {text}
    </span>
  );
}
