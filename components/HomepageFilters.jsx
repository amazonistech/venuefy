"use client";
import { useRef, useState } from "react";
import { eventTypes } from "../lib/publicApi";
export default function HomepageFilters({ categories, filters, onApply }) {
 const dialog = useRef(null), [error,setError] = useState("");
 const active = Object.keys(filters).length > 0;
 function apply(event) {
  event.preventDefault(); const values = Object.fromEntries([...new FormData(event.currentTarget)].filter(([,v])=>v!==""));
  if(values.minPrice && values.maxPrice && Number(values.minPrice)>Number(values.maxPrice)){setError("Maximum price must be at least the minimum price.");return;}
  onApply(values);setError("");dialog.current.close();
 }
 return <><button type="button" className={`outline-chip homepage-filter ${active ? "active-chip" : ""}`} aria-pressed={active} onClick={()=>{setError("");dialog.current.showModal();}}><i className="ri-equalizer-line" aria-hidden="true" /> Filter</button>
 <dialog ref={dialog} className="homepage-filter-dialog" aria-labelledby="homepage-filter-title" onClick={e=>{if(e.target===dialog.current)dialog.current.close();}}>
  <div className="home-filter-heading"><h2 id="homepage-filter-title">Filter venues</h2><button type="button" aria-label="Close filters" onClick={()=>dialog.current.close()}><i className="ri-close-line" aria-hidden="true" /></button></div>
  <form key={JSON.stringify(filters)} className="vf-form" onSubmit={apply}>
   <label>Venue type<select name="category" defaultValue={filters.category || ""}><option value="">All venue types</option>{categories.map(item=><option key={item._id} value={item._id}>{item.name}</option>)}</select></label>
   <div className="vf-field-grid"><label>Minimum price<input type="number" name="minPrice" min="0" placeholder="Any minimum" defaultValue={filters.minPrice || ""} /></label><label>Maximum price<input type="number" name="maxPrice" min="0" placeholder="Any maximum" defaultValue={filters.maxPrice || ""} /></label></div>
   <label>Guests<input type="number" name="guests" min="1" max="1000000" placeholder="Any guest count" defaultValue={filters.guests || ""} /></label>
   <label>Event type<select name="eventType" defaultValue={filters.eventType || ""}><option value="">Any event</option>{Object.entries(eventTypes).map(([key,value])=><option value={key} key={key}>{value}</option>)}</select></label>
   {error && <p role="alert" className="vf-error">{error}</p>}
   <div className="home-filter-actions"><button type="button" className="vf-button outline" onClick={()=>{onApply({});setError("");dialog.current.close();}}>Clear filters</button><button type="submit" className="vf-button">Apply filters</button></div>
  </form>
 </dialog></>;
}
