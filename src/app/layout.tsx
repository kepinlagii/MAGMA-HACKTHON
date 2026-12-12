import type { Metadata, Viewport } from "next";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/dm-sans/700.css";
import "@fontsource/newsreader/500.css";
import "@fontsource/newsreader/600.css";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import PwaRegister from "../components/magma/PwaRegister";

export const metadata: Metadata = {
  title: "MAGMA LOKA – Teman Siaga",
  description:
    "Aplikasi web kesiapsiagaan gunung api berbasis lokasi. Data resmi: MAGMA Indonesia (PVMBG).",
  applicationName: "Magma Loka",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Magma Loka" },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#8c1f1f",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
