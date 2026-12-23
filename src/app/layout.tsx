import type { Metadata } from "next";
import { Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Lembar & Tinta — E-Book Store Editorial",
  description:
    "Koleksi e-book pilihan dengan pembayaran instan Midtrans dan unduhan aman.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${newsreader.variable} ${plusJakartaSans.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-[#FAF8F5] font-sans text-[#1A1918] antialiased selection:bg-[#1A1918] selection:text-[#FAF8F5]">
        {children}
      </body>
    </html>
  );
}