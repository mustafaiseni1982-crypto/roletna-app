/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Avoid AVIF decode path (libheif) until on a patched Next.js line (15.5.24+).
    formats: ["image/webp"],
  },
};

export default nextConfig;
