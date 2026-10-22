// next.config.ts

import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const withMDX = createMDX({
  extension: /\.mdx?$/, // support .mdx files
});

const isDev = process.env.NODE_ENV !== "production";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },

  pageExtensions: ["ts", "tsx", "mdx"],

  // Standalone output for Docker optimization (disabled on Windows to avoid symlink EPERM errors unless NEXT_STANDALONE is set)
  output:
    process.platform === "win32" && !process.env.NEXT_STANDALONE
      ? undefined
      : "standalone",

  // Target modern browsers to eliminate legacy polyfills
  experimental: {},

  // Disable SWC features that might inject polyfills (still fine in dev)
  compiler: {
    removeConsole: true,
  },

  transpilePackages: [],

  // Image optimization — reduce TTL to 0 in dev
  images: {
    formats: ["image/webp", "image/avif"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: isDev ? 0 : 31536000, // <-- 0 in dev
    dangerouslyAllowSVG: true,
    contentDispositionType: "inline",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "api.dicebear.com",
      },
      {
        protocol: "https",
        hostname: "randomuser.me", // <-- added randomuser.me to allowed domains for avatars , it is written in this format because of next/image remotePatterns requirement
      },
    ],
  },

  compress: true,
  poweredByHeader: false,

  // Keep Next's default dev entry lifecycle to avoid manifest races on Windows/OneDrive.
  onDemandEntries: {
    maxInactiveAge: 25 * 1000,
    pagesBufferLength: 2,
  },

  webpack: (config, { isServer, dev }) => {
    // Keep your other bundling optimizations for prod unchanged:
    if (!isServer && !dev) {
      config.target = ["web", "es2020"];
      if (config.module?.rules) {
        config.module.rules.forEach((rule: any) => {
          if (rule.use && Array.isArray(rule.use)) {
            rule.use.forEach((loader: any) => {
              if (loader.loader?.includes("swc-loader")) {
                if (!loader.options) loader.options = {};
                loader.options.jsc = {
                  ...loader.options.jsc,
                  target: "es2020",
                };
              }
            });
          }
        });
      }

      config.optimization = config.optimization || {};
      config.optimization.splitChunks = {
        chunks: "all",
        cacheGroups: {
          default: false,
          vendors: false,
          framework: {
            name: "framework",
            test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
            priority: 40,
            enforce: true,
          },
          vendor: {
            test: /[\\/]node_modules[\\/]/,
            name: "vendors",
            priority: 10,
            reuseExistingChunk: true,
          },
          animations: {
            test: /[\\/]node_modules[\\/](gsap|framer-motion)[\\/]/,
            name: "animations",
            priority: 20,
            reuseExistingChunk: true,
          },
          ui: {
            test: /[\\/]node_modules[\\/](@radix-ui|lucide-react)[\\/]/,
            name: "ui",
            priority: 15,
            reuseExistingChunk: true,
          },
          commons: {
            name: "commons",
            minChunks: 2,
            priority: 5,
            reuseExistingChunk: true,
          },
        },
      };
    }

    return config;
  },

  // In dev: *force* no-cache headers for everything (so browser/CDN won't stash)
  async headers() {
    if (isDev) {
      return [
        {
          source: "/(.*)",
          headers: [
            {
              key: "Cache-Control",
              value:
                "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0, s-maxage=0",
            },
            { key: "Pragma", value: "no-cache" },
            { key: "Expires", value: "0" },
            // keep basic security headers too
            { key: "X-DNS-Prefetch-Control", value: "on" },
            { key: "X-Frame-Options", value: "DENY" },
            { key: "X-Content-Type-Options", value: "nosniff" },
            { key: "Referrer-Policy", value: "origin-when-cross-origin" },
            {
              key: "Permissions-Policy",
              value:
                "camera=(self), microphone=(self), geolocation=(self), payment=(self \"https://checkout.razorpay.com\")",
            },
          ],
        },
      ];
    }

    // Production headers (keep your existing behavior)
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-DNS-Prefetch-Control", value: "on" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value:
              "camera=(self), microphone=(self), geolocation=(self), payment=(self \"https://checkout.razorpay.com\")",
          },
          {
            key: "Link",
            value:
              "<https://www.googletagmanager.com>; rel=preconnect, <https://unpkg.com>; rel=preconnect, <https://storage.googleapis.com>; rel=preconnect",
          },
          {
            key: "Content-Security-Policy-Report-Only",
            value:
              "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://news.google.com https://unpkg.com https://assets.apollo.io https://www.clarity.ms https://checkout.razorpay.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https://images.unsplash.com https://api.dicebear.com https://randomuser.me https://www.googletagmanager.com https://*.google-analytics.com https://c.clarity.ms https://*.clarity.ms; connect-src 'self' wss: https:; frame-src 'self' https://calendly.com https://www.googletagmanager.com https://checkout.razorpay.com https://api.razorpay.com;",
          },
        ],
      },
      {
        source:
          "/(.*)\\.(js|css|woff|woff2|eot|ttf|otf|svg|png|jpg|jpeg|gif|webp|avif|ico|mp4|webm|ogg|mov)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/_next/static/media/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },

  async redirects() {
    return [
      {
        source: "/directory",
        destination: "/site-map",
        permanent: true,
      },
      {
        source: "/coming-soon/site-map",
        destination: "/site-map",
        permanent: true,
      },
      {
        source: "/services/obcrew-service",
        destination: "/products/obcrew",
        permanent: true,
      },
    ];
  },

  async rewrites() {
    const rawBackendUrl =
      process.env.BACKEND_INTERNAL_URL ||
      process.env.NEXT_PUBLIC_BACKEND_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://127.0.0.1:5000";

    // Strip trailing /api if provided (e.g. from NEXT_PUBLIC_API_URL) to avoid double /api/api
    const backendUrl = rawBackendUrl.replace(/\/api\/?$/, "");

    const expressRoutes = [
      "auth",
      "crm",
      "attendance",
      "employee",
      "clients",
      "client",
      "hr",
      "admin",
      "supervisor",
      "meetings",
      "projects",
      "tasks",
      "events",
      "sticky-notes",
      "calendar",
      "vacations",
      "leaves",
      "profile",
      "work-sessions",
      "chat",
      "dashboard",
      "performance-reviews",
      "roles",
      "departments",
      "training",
      "feedback",
      "equipment",
      "job-postings",
      "applicants",
      "oblink",
      "audio-room",
      "public",
    ];

    const apiRewrites = backendUrl
      ? expressRoutes.map((route) => ({
        source: `/api/${route}/:path*`,
        destination: `${backendUrl}/api/${route}/:path*`,
      }))
      : [];

    const socketRewrites = backendUrl
      ? [
          {
            source: "/socket.io/:path*",
            destination: `${backendUrl}/socket.io/:path*`,
          },
        ]
      : [];

    return [
      {
        source: "/terms-accessibility",
        destination: "/legal/accessibility",
      },
      {
        source: "/privacy-policy",
        destination: "/legal/privacy-policy",
      },
      ...socketRewrites,
      ...apiRewrites,
    ];
  },
};

export default withMDX(nextConfig);
