// El navegador le habla a Next (/api/...) y Next reenvía al backend.
// Así no hace falta CORS en el backend ni tocarlo.
const BACKEND_URL = process.env.BACKEND_URL || "http://127.0.0.1:3000";

/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${BACKEND_URL}/:path*` }];
  },
};

export default nextConfig;
