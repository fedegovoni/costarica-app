import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Serve per aprire il dev server dal telefono sulla rete locale.
  allowedDevOrigins: ["127.0.0.1", "localhost", "192.168.*.*"],
  // Immagine Docker minima per Cloud Run.
  output: "standalone",
};

export default nextConfig;
