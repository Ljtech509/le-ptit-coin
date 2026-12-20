// Seul le stockage photos de CE projet peut passer par l'optimiseur d'images (protège le quota gratuit)
const blobId = String(process.env.BLOB_READ_WRITE_TOKEN || "").split("_")[3];
const blobHosts = blobId && /^[a-z0-9]+$/i.test(blobId) ? [{ protocol: "https", hostname: `${blobId.toLowerCase()}.public.blob.vercel-storage.com` }] : [];
/** @type {import('next').NextConfig} */
const security = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];
const nextConfig = {
  poweredByHeader: false,
  images: { remotePatterns: blobHosts, minimumCacheTTL: 2678400 },
  async headers() {
    return [
      { source: "/(.*)", headers: security },
      { source: "/(admin|compte)(.*)", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "no-store" }] },
      { source: "/api/(.*)", headers: [{ key: "Cache-Control", value: "no-store" }] },
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }, { key: "Service-Worker-Allowed", value: "/" }] },
    ];
  },
};
export default nextConfig;
