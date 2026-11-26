"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
export default function CardCarousel({ images = [], href, name }) {
  const touch = useRef(null);
  const [index, setIndex] = useState(0),
    [paused, setPaused] = useState(false);
  const count = images.length;
  useEffect(() => {
    if (
      count < 2 ||
      paused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), 5000);
    return () => clearInterval(timer);
  }, [count, paused]);
  return (
    <div
      className="card-carousel"
      onTouchStart={(e) => {
        touch.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touch.current == null || count < 2) return;
        const delta = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(delta) > 40)
          setIndex((i) => (i + (delta < 0 ? 1 : count - 1)) % count);
        touch.current = null;
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Link href={href} aria-label={name}>
        {count ? (
          images.map((src, i) => (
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
        <>
          <button
            type="button"
            className="carousel-prev"
            aria-label={`Previous photo of ${name}`}
            onClick={() => setIndex((i) => (i + count - 1) % count)}
          >
            <i className="ri-arrow-left-s-line" />
          </button>
          <button
            type="button"
            className="carousel-next"
            aria-label={`Next photo of ${name}`}
            onClick={() => setIndex((i) => (i + 1) % count)}
          >
            <i className="ri-arrow-right-s-line" />
          </button>
          <div className="carousel-dots">
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                aria-label={`Photo ${i + 1} of ${name}`}
                aria-pressed={i === index % count}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
