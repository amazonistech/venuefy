const backend = new URL(
  (
    process.env.NEXT_PUBLIC_BACKEND_SERVER || "http://localhost:5000/api"
  ).replace(/\/api\/?$/, ""),
);
const trusted = [
  backend.origin,
  "https://venuefy.in",
  "https://www.venuefy.in",
  "https://listing.venuefy.in",
  "https://api.venuefy.in",
];
export const imageOrigins = [...new Set(trusted)];
export const imageConfig = {
  remotePatterns: imageOrigins.map((origin) => {
    const url = new URL(origin);
    return {
      protocol: url.protocol.slice(0, -1),
      hostname: url.hostname,
      port: url.port,
      pathname: "/uploads/**",
      search: "",
    };
  }),
  // Development/self-hosted backend is explicitly limited to its configured uploads URL.
  dangerouslyAllowLocalIP: ["localhost", "127.0.0.1", "[::1]"].includes(
    backend.hostname,
  ),
  maximumRedirects: 0,
  qualities: [75, 85],
  deviceSizes: [320, 480, 640, 750, 828, 1080, 1280, 1600, 1920, 2560],
  formats: ["image/webp"],
  minimumCacheTTL: 60,
};
export function canOptimizeImage(src) {
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    const url = new URL(src);
    return (
      imageOrigins.includes(url.origin) &&
      url.pathname.startsWith("/uploads/") &&
      !url.search
    );
  } catch {
    return false;
  }
}
