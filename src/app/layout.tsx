import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Fraunces,
  IBM_Plex_Mono,
  Lexend,
  Space_Grotesk,
} from "next/font/google";
import { WeatherShell } from "@/components/weather/WeatherShell";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin", "vietnamese"],
  axes: ["SOFT", "WONK", "opsz"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const lexend = Lexend({
  variable: "--font-lexend",
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nguyễn Thị Ngọc Như (25032198) · Portfolio 4 Mùa & Thời Tiết",
  description:
    "Portfolio học phần Nhập môn Công nghệ số & Ứng dụng Trí tuệ nhân tạo — Nguyễn Thị Ngọc Như (QH-2025-X-QTB, Quốc tế học, VNU-USSH).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${fraunces.variable} ${cormorant.variable} ${spaceGrotesk.variable} ${lexend.variable} ${ibmPlexMono.variable}`}
    >
      <body className="antialiased">
        <WeatherShell>{children}</WeatherShell>
      </body>
    </html>
  );
}
