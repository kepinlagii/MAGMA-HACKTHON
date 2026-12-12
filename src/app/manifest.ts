import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MAGMA LOKA – Teman Siaga",
    short_name: "Magma Loka",
    description:
      "Asisten kesiapsiagaan gunung api berbasis lokasi. Data resmi MAGMA Indonesia (PVMBG).",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f2eee9",
    theme_color: "#8c1f1f",
    lang: "id",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
