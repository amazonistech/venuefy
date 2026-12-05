"use client";
import { useRef, useState } from "react";
import Link from "next/link";
export default function CardCarousel({ images = [], href, name }) {
  const touch = useRef(null),
    [index, setIndex] = useState(0);
  const photos = images.slice(0, 3),
    count = photos.length;
  return (
    <div
      className="card-carousel"
      onMouseEnter={() => count > 1 && setIndex(1)}
      onMouseMove={(e) => {
        if (count < 2) return;
        const r = e.currentTarget.getBoundingClientRect();
        setIndex(
          Math.min(
            count - 1,
            Math.floor(((e.clientX - r.left) / r.width) * count),
          ),
        );
      }}
      onMouseLeave={() => setIndex(0)}
      onTouchStart={(e) => {
        touch.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (
          touch.current != null &&
          count > 1 &&
          Math.abs(e.changedTouches[0].clientX - touch.current) > 40
        )
          setIndex((i) => (i + 1) % count);
        touch.current = null;
      }}
    >
      <Link href={href} aria-label={name}>
        {count ? (
          photos.map((src, i) => (
            <img
              key={src}
              src={src}
              alt=""
              loading="lazy"
              className={i === index % count ? "visible" : ""}
            />
          ))
        ) : (
          <i className="ri-building-line" />
        )}
      </Link>
      {count > 1 && (
        <div className="carousel-dots">
          {photos.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`Photo ${i + 1} of ${name}`}
              aria-pressed={i === index % count}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
