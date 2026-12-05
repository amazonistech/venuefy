"use client";

import { useEffect, useRef, useState } from "react";

export default function ListingMap({ items }) {
  const node = useRef(null);
  const map = useRef(null);
  const layer = useRef(null);
  const [leaflet, setLeaflet] = useState(null);
  const [failed, setFailed] = useState(false);
  const [tileFailed, setTileFailed] = useState(false);
  const tiles = useRef(null);
  const hasPins = items.some((item) => item.coordinates);

  useEffect(() => {
    if (!hasPins) return;
    let active = true;
    let resize;
    import("leaflet")
      .then(({ default: L }) => {
        if (!active || !node.current) return;
        map.current = L.map(node.current, { scrollWheelZoom: false }).setView(
          [22.8, 79.5],
          5,
        );
        layer.current = L.layerGroup().addTo(map.current);
        tiles.current = L.tileLayer(
          process.env.NEXT_PUBLIC_MAP_TILE_URL ||
            "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
          {
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            referrerPolicy: "strict-origin-when-cross-origin",
          },
        )
          .on("tileerror", () => {
            if (active) setTileFailed(true);
          })
          .on("tileload", () => {
            if (active) setTileFailed(false);
          })
          .addTo(map.current);
        resize = new ResizeObserver(() => map.current?.invalidateSize());
        resize.observe(node.current);
        requestAnimationFrame(() => map.current?.invalidateSize());
        setLeaflet(L);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
      resize?.disconnect();
      map.current?.remove();
      map.current = null;
    };
  }, [hasPins]);

  useEffect(() => {
    if (!map.current || !leaflet) return;
    layer.current.clearLayers();
    const points = items.filter((item) => item.coordinates);
    for (const item of points) {
      const icon = leaflet.divIcon({
        className: "map-price",
        html: "",
        iconSize: [80, 30],
      });
      const marker = leaflet
        .marker(item.coordinates, { icon, title: item.name })
        .addTo(layer.current);
      marker.getElement().textContent = item.price;
      const popup = document.createElement(item.href ? "a" : "strong");
      popup.textContent = item.name;
      if (item.href) popup.href = item.href;
      marker.bindPopup(popup);
    }
    if (points.length)
      map.current.fitBounds(
        points.map((item) => item.coordinates),
        { padding: [34, 34], maxZoom: 14 },
      );
  }, [items, leaflet]);

  if (!hasPins || failed)
    return (
      <div className="map-empty">
        <i className="ri-map-pin-line" aria-hidden="true" />
        <p>
          {failed
            ? "The map could not load."
            : "Map pins appear when a listing has a published location."}
        </p>
      </div>
    );
  return (
    <div className="map-wrap">
      {tileFailed && (
        <div className="map-tile-error" role="status">
          Map tiles could not load.{" "}
          <button
            type="button"
            onClick={() => {
              setTileFailed(false);
              tiles.current?.redraw();
            }}
          >
            Retry map
          </button>{" "}
          <a
            href={`https://www.openstreetmap.org/?mlat=${items.find((x) => x.coordinates)?.coordinates[0]}&mlon=${items.find((x) => x.coordinates)?.coordinates[1]}#map=16/${items.find((x) => x.coordinates)?.coordinates.join("/")}`}
            target="_blank"
            rel="noreferrer"
          >
            Open venue location
          </a>
        </div>
      )}
      <div
        ref={node}
        className="catalog-map"
        aria-label="Map of published locations"
      />
      <button
        type="button"
        className="map-fullscreen"
        aria-label="Expand map"
        onClick={() => {
          const el = node.current.parentElement;
          if (document.fullscreenElement) document.exitFullscreen();
          else el.requestFullscreen?.();
          setTimeout(() => map.current?.invalidateSize(), 150);
        }}
      >
        <i className="ri-fullscreen-line" />
      </button>
    </div>
  );
}
