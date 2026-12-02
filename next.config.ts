import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // The product API allows ~3 reads/second. One prerender worker shares the "use cache"
    // entries across pages, and low concurrency keeps bursts under the limit.
    staticGenerationMinPagesPerWorker: 50,
    staticGenerationMaxConcurrency: 2,
    staticGenerationRetryCount: 2,
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.shopify.com" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

export default nextConfig
