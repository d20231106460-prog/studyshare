import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SettingsProvider } from "./SettingsContext";
import AuthGuard from "@/components/AuthGuard";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "StudyShare",
  description: "Platform Perkongsian Nota Pembelajaran",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ms">
      <body
        className={`${inter.className} bg-[#050914] text-gray-100 antialiased`}
      >
        <SettingsProvider>
          <AuthGuard>{children}</AuthGuard>
        </SettingsProvider>
      </body>
    </html>
  );
}
