/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Serve modern formats for better Core Web Vitals scores.
    formats: ['image/avif', 'image/webp'],
    // Seed data uses Unsplash placeholder photos. Replace/extend this list
    // when you host your own car images on a CDN or in /public.
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
};

export default nextConfig;
