const destinationPattern = /mountain|beach|palace|island|forest|nature/i;
export const isDestinationCategory = (item) =>
  item.displayGroup
    ? item.displayGroup === "destination"
    : destinationPattern.test(item.name);
const upper = [
  ["Destination Wedding", /destination/i, "ri-plane-fill"],
  ["Banquet Halls", /banq|benq/i, "ri-bank-line"],
  ["Farmhouse", /farm/i, "ri-tree-line"],
  ["Hotels", /hotel/i, "ri-building-line"],
  ["Resorts", /resort/i, "ri-tree-fill"],
  ["Wedding Lawns", /lawn/i, "ri-leaf-line"],
  ["Rooftop", /roof/i, "ri-building-2-line"],
  ["Venue", /^venue$/i, "ri-building-line"],
  ["Corporate Venue", /corporate/i, "ri-briefcase-line"],
];
export function upperVenueCategories(categories = []) {
  const eligible = categories.filter((item) => !isDestinationCategory(item)),
    used = new Set();
  const base = upper.map(([name, pattern, icon]) => {
    const match = eligible.find((item) => pattern.test(item.name));
    if (match) used.add(match._id);
    return { ...match, name, icon: match?.icon || icon };
  });
  return [...base, ...eligible.filter((item) => !used.has(item._id))];
}
