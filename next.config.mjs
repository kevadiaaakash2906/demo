/** @type {import('next').NextConfig} */
const nextConfig = {
  // Builds plain static files into the "out" folder, which Cloudflare Pages can host directly.
  output: 'export',
  images: { unoptimized: true }
};
export default nextConfig;
