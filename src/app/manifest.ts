import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "OCEAN - Personality Test",
    short_name: "OCEAN",
    description: "Tes kepribadian Big Five berbasis IPIP, jalan sepenuhnya di browser.",
    start_url: "/",
    display: "standalone",
    background_color: "#141518",
    theme_color: "#141518",
    lang: "id",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
