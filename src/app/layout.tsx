import type { Metadata, Viewport } from "next";
import {
  Anton,
  Bowlby_One,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Unbounded,
} from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { sharedMetadata } from "./metadata";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
});

const bowlbyOne = Bowlby_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bowlby",
});

const unbounded = Unbounded({
  subsets: ["latin"],
  variable: "--font-unbounded",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = sharedMetadata;

export const viewport: Viewport = {
  themeColor: "#141518",
  colorScheme: "dark",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${anton.variable} ${bowlbyOne.variable} ${unbounded.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <body className="min-h-screen antialiased flex flex-col bg-[#141518] text-[#F4F4F5] font-sans selection:bg-[#E5B869] selection:text-[#17181B]">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
