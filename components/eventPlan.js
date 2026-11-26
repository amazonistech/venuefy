export function addPlanItem(item) {
  let items;
  try {
    items = JSON.parse(localStorage.getItem("venuefy:event-plan") || "[]");
  } catch {
    items = [];
  }
  if (items.length >= 20)
    throw new Error("An event plan can contain up to 20 items.");
  items.push(item);
  localStorage.setItem("venuefy:event-plan", JSON.stringify(items));
}
