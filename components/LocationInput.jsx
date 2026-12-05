"use client";
import { useState } from "react";
import usePublicData from "./usePublicData";
const regions = [
  "Delhi",
  "Haryana",
  "Himachal Pradesh",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Chandigarh",
  "Jammu and Kashmir",
  "Ladakh",
  "Puducherry",
  "Andaman and Nicobar Islands",
  "Lakshadweep",
  "Dadra and Nagar Haveli and Daman and Diu",
];
export default function LocationInput({ initial = "", service = false }) {
  const [value, setValue] = useState(initial),
    [open, setOpen] = useState(false),
    [active, setActive] = useState(-1);
  const cities = usePublicData("/cities/public?limit=100");
  const options = [
    ...new Set([...(cities.data?.cities || []).map((c) => c.name), ...regions]),
  ]
    .filter(
      (name) =>
        value.trim() &&
        name.toLowerCase().startsWith(value.trim().toLowerCase()),
    )
    .slice(0, 8);
  function choose(name) {
    setValue(name);
    setOpen(false);
    setActive(-1);
  }
  return (
    <span className="location-autocomplete">
      <input
        name="search"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        maxLength={100}
        placeholder={service ? "City, area or service" : "City, area or venue"}
        role="combobox"
        aria-label="City, area or venue"
        aria-autocomplete="list"
        aria-expanded={open && options.length > 0}
        aria-controls="location-options"
        aria-activedescendant={
          active >= 0 ? `location-option-${active}` : undefined
        }
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setActive((i) => Math.min(i + 1, options.length - 1));
          }
          if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((i) => Math.max(0, i - 1));
          }
          if (e.key === "Enter" && open && active >= 0) {
            e.preventDefault();
            choose(options[active]);
          }
        }}
      />
      {open && options.length > 0 && (
        <ul
          id="location-options"
          className="location-suggestions"
          role="listbox"
        >
          {options.map((name, i) => (
            <li
              id={`location-option-${i}`}
              key={name}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(name);
              }}
            >
              {name}
            </li>
          ))}
        </ul>
      )}
    </span>
  );
}
