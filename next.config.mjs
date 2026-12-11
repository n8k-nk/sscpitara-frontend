import { fileURLToPath } from "node:url";

const backend = process.env.DJANGO_ORIGIN ?? "http://127.0.0.1:8024";

// Django serves only JSON (/api), the editorial admin and uploaded files. Every page is rendered here.
export default {
  // A self-contained server build for the Docker image (see Dockerfile). Vercel ignores it.
  output: "standalone",
  trailingSlash: true,
  allowedDevOrigins: ["127.0.0.1"],
  experimental: { proxyClientMaxBodySize: 64 * 1024 * 1024, proxyTimeout: 150_000 },
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
  async redirects() {
    return [
      { source: "/arena/:path*", destination: "/games/:path*", permanent: true },
    ];
  },
  async rewrites() {
    return [
      { source: "/api/:rest*", destination: `${backend}/api/:rest*/` },
      { source: "/admin/:rest*", destination: `${backend}/admin/:rest*/` },
      ...["static", "media"].map((path) => ({
        source: `/${path}/:file*`,
        destination: `${backend}/${path}/:file*`,
      })),
    ];
  },
};
