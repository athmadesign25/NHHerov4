import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import dropdownAffordance from "./DropdownAffordance.module.css";
import Navbar from "@/components/layout/Navbar";
import FooterRevealWrapper from "@/components/layout/FooterRevealWrapper";
import SmoothScroll from "@/components/ui/SmoothScroll";
import PageScrollbar from "@/components/ui/PageScrollbar";
import CookieConsent from "@/components/privacy/CookieConsent";

const inter = localFont({
  src: "./fonts/InterVariable.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Best Multispeciality Private Hospital in India | Narayana Health",
  description:
    "India's most trusted hospital network with 3,000+ specialists across 30+ specialities. Book appointments, find doctors, and access world-class healthcare.",
  keywords: "Narayana Health, hospital, doctors, cardiology, oncology, book appointment",
  openGraph: {
    title: "Narayana Health",
    description: "World-Class Care, Close to Home",
    type: "website",
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className={dropdownAffordance.root} suppressHydrationWarning>
        {/* Global UI interactions */}
        <SmoothScroll />

        {/* Layout */}
        <div data-site-header><Navbar /></div>
        <FooterRevealWrapper>{children}</FooterRevealWrapper>
        <PageScrollbar />
        <CookieConsent />
      </body>
    </html>
  );
}
