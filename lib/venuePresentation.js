import options from "./venuePresentation.json";
export const displayIcon = (label) =>
  [...options.overviewFeatures, ...options.venueHighlights].find(
    (x) => x.label === label,
  )?.icon || "checkbox-circle-line";
export function displayPolicies(venue) {
  const p = venue.displayPolicies || {};
  return options.policyOptions
    .filter(
      (x) =>
        !["alcoholLicenseRequired", "outsideAlcoholAllowed"].includes(x.key) &&
        typeof p[x.key] === "boolean",
    )
    .map((x) => {
      let text = p[x.key] ? x.yes : x.no;
      if (
        x.key === "alcoholAllowed" &&
        p.alcoholAllowed &&
        p.alcoholLicenseRequired === true
      )
        text += " (with license)";
      if (x.key === "musicAllowed" && p.musicAllowed && p.musicEndTime) {
        const [h, m] = p.musicEndTime.split(":");
        text += ` (Till ${Number(h) % 12 || 12}:${m} ${Number(h) >= 12 ? "PM" : "AM"})`;
      }
      return { text, icon: x.icon };
    });
}
export function venueFacts(venue) {
  const d = venue.record,
    v = d.displayDetails || {};
  const facts = [
    { icon: "team-line", value: d.maxGuests, label: "Guest Capacity" },
    {
      icon: "restaurant-line",
      value: v.diningCapacity,
      label: "Dining Capacity",
    },
    { icon: "car-line", value: v.parkingCapacity, label: "Parking Capacity" },
    { icon: "hotel-bed-line", value: v.guestRooms, label: "Guest Rooms" },
    {
      icon: "building-2-line",
      value: options.venueSettings.find((x) => x.value === v.venueSetting)
        ?.label,
      label: "Venue Setting",
    },
  ];
  if (!Object.values(v).some((x) => x != null && x !== ""))
    facts.splice(
      1,
      0,
      ...(d.keyHighlights || []).slice(0, 3).map((x) => ({
        icon: /^ri-[a-z0-9-]+$/.test(x.iconTag || "")
          ? x.iconTag.slice(3)
          : "building-line",
        value: x.number ?? x.text,
        label: x.text,
      })),
    );
  facts.push({
    icon: "price-tag-3-line",
    value: venue.price,
    label: d.isFixedPrice ? "Starting from / event" : "Starting from / plate",
  });
  return facts.filter((x) => x.value != null && x.value !== "").slice(0, 6);
}
