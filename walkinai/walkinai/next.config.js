/** @type {import('next').NextConfig} */
const nextConfig = {
  // Required to use pdf-parse in API routes (Node.js runtime)
  serverExternalPackages: ["pdf-parse"],
};

module.exports = nextConfig;
