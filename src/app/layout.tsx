import type { Metadata } from "next";
import { Bricolage_Grotesque, Caveat } from "next/font/google";
import "./globals.css";

const sans = Bricolage_Grotesque({
  variable: "--font-sans",
  subsets: ["latin"],
});

const pen = Caveat({
  variable: "--font-pen",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "DarkPattern X-Ray: see the tricks a website plays on you",
  description:
    "Paste a shopping, travel or subscription site. An AI agent shops it like a real customer, stops before paying, and marks up every manipulative design it finds.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${pen.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
