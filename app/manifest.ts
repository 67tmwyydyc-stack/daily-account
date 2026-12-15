import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Daily Account",
    short_name: "Daily Account",
    description: "Your daily financial workspace",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#F7F8F3",
    theme_color: "#174D3B",
    orientation: "any",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
