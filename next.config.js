/** @type {import('next').NextConfig} */
const nextConfig = {
  // Set output to 'export' for Azure Static Web Apps deployment
  output: 'export',
  
  // Disable image optimization since Azure Static Web Apps doesn't support it
  images: {
    unoptimized: true,
  },

  // Trailing slash is recommended for static exports
  trailingSlash: true,
  
  // Enable React strict mode for better development experience
  reactStrictMode: true,
  
  // Next.js 15 already has App Router as default, no need to enable it explicitly
};

module.exports = nextConfig;
