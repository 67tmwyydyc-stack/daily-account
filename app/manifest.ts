import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Daily Account",
    short_name: "Daily Account",
    description: "Daily financial management",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#F7F8F3",
    theme_color: "#174D3B",
    lang: "en",
    icons: [
      {
        src: "/icons/daily-account.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
