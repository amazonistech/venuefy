"use client";
import { useState } from "react";
import Link from "next/link";
import { hrefWith } from "../lib/publicApi";
const tabs=["Popular","Destination Venue","Wedding Venue","Banquet Hall","Resorts","Farmhouse","Rooftops","Corporate Events","Others"];
export default function HomepageFooterExplore({ places, locations=[],categories=[] }) {
 const [active,setActive]=useState("Popular"),[more,setMore]=useState(false);
 const existing=new Set(places.flatMap(([name,,search])=>[name,search].filter(Boolean).map(x=>x.toLowerCase())));
 const extra=locations.filter(item=>!existing.has(item.name.toLowerCase())).map(item=>[item.name,"Explore venues",item.name]);
 const rows=more?[...places,...extra]:places;
 const category=categories.find(item=>item.name.toLowerCase().includes(active.toLowerCase().replace(/s$/, "")));
 return <section className="footer-explore"><h2>Explore Popular Venue &amp; Location</h2>
 <div className="footer-top-links" role="tablist" aria-label="Popular venue categories">{tabs.map(name=><button type="button" role="tab" id={`home-footer-${name.replaceAll(" ","-")}`} aria-controls="homepage-footer-locations" aria-selected={name===active} key={name} onClick={()=>{setActive(name);setMore(false);}}>{name}</button>)}</div>
 <div className="footer-city-grid" role="tabpanel" id="homepage-footer-locations" aria-labelledby={`home-footer-${active.replaceAll(" ","-")}`}>
 {rows.map(([name,subtitle,city])=><Link key={name} href={hrefWith("/venues",{city:city||name,...(active!=="Popular"?(category?{category:category._id}:{search:active}):{})})}>{name}<small>{subtitle}</small></Link>)}
 {extra.length?<button type="button" className="footer-show-more" aria-expanded={more} onClick={()=>setMore(!more)}>{more?"Show less":"Show more"} <i className={`ri-arrow-${more?"up":"down"}-s-line`} aria-hidden="true" /></button>:<Link className="footer-show-more" href="/venues">Show more <i className="ri-arrow-down-s-line" aria-hidden="true" /></Link>}
 </div></section>;
}
