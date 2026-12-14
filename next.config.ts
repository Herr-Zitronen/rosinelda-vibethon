import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
  async redirects() {
    return [
      { source: "/sabores", destination: "/menu", permanent: true },
      { source: "/historia", destination: "/visitanos", permanent: true },
      { source: "/arma-tu-helado", destination: "/pedido", permanent: true },
    ];
  },
  serverExternalPackages: ["@libsql/client"],
};

export default nextConfig;
