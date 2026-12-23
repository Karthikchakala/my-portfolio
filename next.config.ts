import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { qualities: [75, 90] },
  // Older versions of the site shared these file names.
  redirects: async () =>
    ["/Resume_CK.pdf", "/Resume_Chakala_karthik.pdf"].map((source) => ({
      source,
      destination: "/Karthik_FS_Resume.pdf",
      permanent: false,
    })),
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    },
  ],
};

export default nextConfig;
