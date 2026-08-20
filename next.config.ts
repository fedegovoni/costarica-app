import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Serve per aprire il dev server dal telefono sulla rete locale.
  allowedDevOrigins: ["127.0.0.1", "localhost", "192.168.*.*"],
};

export default nextConfig;
