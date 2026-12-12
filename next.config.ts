import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

// Phones on the same Wi-Fi open the dev server by this machine's network address, not "localhost".
// Next.js only serves its development scripts to origins it knows, so list this machine's addresses,
// plus any host in XRAY_DEV_ORIGINS (comma-separated, for a tunnel).
const lanAddresses = Object.values(networkInterfaces())
  .flat()
  .filter((a) => a && a.family === "IPv4" && !a.internal)
  .map((a) => a!.address);
const extraOrigins = (process.env.XRAY_DEV_ORIGINS || "")
  .split(",")
  .map((h) => h.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  allowedDevOrigins: [...lanAddresses, ...extraOrigins],
  // Playwright launches a real browser binary; keep it out of the server bundle.
  serverExternalPackages: ["playwright", "playwright-core"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
