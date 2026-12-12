// @ts-check
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://tagmanager.google.com;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://tagmanager.google.com;
  font-src 'self' https://fonts.gstatic.com;
  img-src 'self' data: blob: /uploads/ https://www.googletagmanager.com https://*.google-analytics.com https://*.googletagmanager.com;
  media-src 'self' /uploads/;
  connect-src 'self' https://www.google.com https://*.google.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.doubleclick.net https://*.g.doubleclick.net;
  frame-src https://www.googletagmanager.com;
  frame-ancestors 'self';
`.replace(/\n/g, ' ').trim();

const securityHeaders = [
  // 🔒 SECURITY: Prevent clickjacking (SAMEORIGIN allows the admin live-preview iframe)
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  // 🔒 SECURITY: Prevent MIME type sniffing
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // 🔒 SECURITY: Enable HSTS (1 year, include subdomains)
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' },
  // 🔒 SECURITY: Control referrer info
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // 🔒 SECURITY: Restrict browser features
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  // 🔒 SECURITY: Content Security Policy
  { key: 'Content-Security-Policy', value: ContentSecurityPolicy },
  // 🔒 SECURITY: Prevent XSS in older browsers
  { key: 'X-XSS-Protection', value: '1; mode=block' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow LAN access to the dev server (HMR/resources) e.g. http://192.168.1.2:3000
  allowedDevOrigins: ['192.168.1.2'],

  // Keep native addons on the Node server (not Edge/middleware)
  serverExternalPackages: ['bcrypt', 'node-gyp-build', '@prisma/client', 'prisma'],

  // Standalone output for Hostinger Node.js hosting
  output: 'standalone',

  // Turbopack (next dev) reads tsconfig "paths" automatically — empty config
  // silences the "webpack config with no turbopack config" error.
  turbopack: {},

  // Explicit webpack alias for @/ path — required when building with --webpack
  // since tsconfig "moduleResolution: bundler" paths are not auto-picked up.
  webpack(config) {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': path.resolve(__dirname, 'src'),
    };
    return config;
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
