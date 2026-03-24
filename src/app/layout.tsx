import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import { Cormorant_Garamond } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Meridian — Your Thinking Mirror",
  description: "Private journaling companion and thinking mirror",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${GeistMono.variable} ${cormorant.variable} font-mono bg-bg text-text-primary crt-scanlines crt-vignette`}
      >
        {children}
      </body>
    </html>
  );
}
