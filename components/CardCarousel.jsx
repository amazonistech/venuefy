"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ResponsiveImage from "./ResponsiveImage";
export default function CardCarousel({
  images = [],
  href,
  name,
  autoPlay = false,
  hoverOnly = false,
}) {
  const touch = useRef(null),
    [index, setIndex] = useState(0),
    [paused, setPaused] = useState(false);
  const photos = images.slice(0, 3),
    count = photos.length;
  useEffect(() => {
    if (!autoPlay || count < 2 || paused) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = setInterval(() => {
      if (!document.hidden && !media.matches)
        setIndex((value) => (value + 1) % count);
    }, 3500);
    return () => clearInterval(timer);
  }, [autoPlay, count, paused]);
  return (
    <div
      className="card-carousel"
      onMouseEnter={() =>
        autoPlay ? setPaused(true) : !hoverOnly && count > 1 && setIndex(1)
      }
      onMouseMove={(e) => {
        if (autoPlay || count < 2 || e.target.closest(".carousel-dots")) return;
        const r = e.currentTarget.getBoundingClientRect();
        setIndex(
          Math.min(
            count - 1,
            Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * count)),
          ),
        );
      }}
      onMouseLeave={() => (autoPlay ? setPaused(false) : setIndex(0))}
      onFocusCapture={() => autoPlay && setPaused(true)}
      onBlurCapture={(event) => {
        if (autoPlay && !event.currentTarget.contains(event.relatedTarget))
          setPaused(false);
      }}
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
            <ResponsiveImage
              fill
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
      {autoPlay && count > 1 && (
        <div className="home-carousel-controls">
          <button
            type="button"
            aria-label={`Previous photo of ${name}`}
            onClick={() => setIndex((value) => (value - 1 + count) % count)}
          >
            <i className="ri-arrow-left-s-line" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={`Next photo of ${name}`}
            onClick={() => setIndex((value) => (value + 1) % count)}
          >
            <i className="ri-arrow-right-s-line" aria-hidden="true" />
          </button>
        </div>
      )}
      {hoverOnly && count > 1 ? (
        <div
          className="carousel-dots hover-photo-indicators"
          role="group"
          aria-label={`Photo controls for ${name}`}
        >
          <button
            type="button"
            aria-label={`Previous photo of ${name}`}
            onClick={() => setIndex((value) => (value - 1 + count) % count)}
          />
          <span aria-hidden="true" />
          <button
            type="button"
            aria-label={`Next photo of ${name}`}
            onClick={() => setIndex((value) => (value + 1) % count)}
          />
        </div>
      ) : (
        count > 1 && (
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
        )
      )}
    </div>
  );
}
