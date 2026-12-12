import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MAGMA LOKA – Teman Siaga",
  description:
    "Aplikasi web kesiapsiagaan gunung api berbasis lokasi. Data resmi: MAGMA Indonesia (PVMBG).",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
