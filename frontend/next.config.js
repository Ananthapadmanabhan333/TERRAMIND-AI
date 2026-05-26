/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Disable lint check during production build for instant deploy compatibility
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  }
};

module.exports = nextConfig;
