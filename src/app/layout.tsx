import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { PRODUCT_KEYWORDS } from "@/lib/site-content";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ismywebsitepostquantum.vercel.app"),
  title: "Is my website post-quantum?",
  description:
    "Test any website for hybrid post-quantum TLS key exchange (ML-KEM) and inspect its certificate chain.",
  keywords: PRODUCT_KEYWORDS,
  openGraph: {
    url: "https://ismywebsitepostquantum.vercel.app",
    siteName: "Is my website post-quantum?",
    title: "Is my website post-quantum?",
    description:
      "Live TLS 1.3 handshake probe scoring post-quantum traffic encryption (X25519MLKEM768) and certificate authentication.",
    type: "website",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Is my website post-quantum? Sample report for secure.com scoring 100/100 (A+).",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Is my website post-quantum?",
    description:
      "Score any website on post-quantum TLS key exchange (ML-KEM) and certificate readiness.",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Is my website post-quantum? Sample report for secure.com scoring 100/100 (A+).",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-screen bg-white text-[#171717] font-sans antialiased selection:bg-[#171717] selection:text-white">
        {children}
      </body>
    </html>
  );
}
