"use client";
import { useRef } from "react";
export default function VenueTypeStrip({ children, action, leading }) {
  const start = useRef(null),
    dragged = useRef(false);
  return (
    <div className={`venue-type-layout ${leading ? "has-fixed-filter" : ""}`}>
      {leading && <div className="venue-type-leading">{leading}</div>}
      <div
        className="type-chips venue-type-scroll"
        aria-label="Venue types"
        onPointerDown={(e) => {
          if (e.pointerType === "touch" || e.button !== 0) return;
          dragged.current = false;
          start.current = {
            x: e.clientX,
            left: e.currentTarget.scrollLeft,
            id: e.pointerId,
          };
        }}
        onPointerMove={(e) => {
          if (!start.current) return;
          const delta = e.clientX - start.current.x;
          if (Math.abs(delta) > 5) {
            dragged.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            e.currentTarget.scrollLeft = start.current.left - delta;
            e.preventDefault();
          }
        }}
        onPointerUp={(e) => {
          start.current = null;
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            e.currentTarget.releasePointerCapture(e.pointerId);
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
        onClickCapture={(e) => {
          if (dragged.current) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        onDragStart={(e) => e.preventDefault()}
      >
        {children}
      </div>
      <div className="venue-type-action">{action}</div>
    </div>
  );
}
