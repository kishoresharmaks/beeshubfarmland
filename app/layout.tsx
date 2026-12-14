import type { Metadata } from "next";
import { Outfit, Inter } from "next/font/google";
import PostHogInit from "@/components/PostHogInit";
import ImpactAnalytics from "@/components/ImpactAnalytics";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Bees Hub Farmland | Pure Honey & Organic Products India",
    template: "%s | Bees Hub Farmland",
  },
  description:
    "Farm-sourced forest honey, superfood powders & cold-pressed oils from Bees Hub Farmland, Tamil Nadu. Retail & wholesale agricultural supply.",
  keywords: [
    "BEES HUB FARMLAND PRIVATE LIMITED",
    "Bees Hub Farmland",
    "Pure Forest Honey India",
    "Natural Honey Tamil Nadu",
    "Dehydrated Nendran Banana Powder",
    "Red Banana Powder",
    "Natural Dates Powder",
    "Cold Pressed Virgin Coconut Oil",
    "Cold Pressed Sesame Oil",
    "Superfood Powders India",
    "Wholesale Agricultural Ingredients",
    "Private Label Honey Bottling India",
    "Kanyakumari Farm Products",
  ],
  authors: [{ name: "BEES HUB FARMLAND PRIVATE LIMITED" }],
  creator: "BEES HUB FARMLAND PRIVATE LIMITED",
  publisher: "BEES HUB FARMLAND PRIVATE LIMITED",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.png", type: "image/png" },
    ],
    apple: "/logo.jpg",
  },
  openGraph: {
    title: "Bees Hub Farmland | Pure Honey & Organic Products India",
    description:
      "Farm-sourced forest honey, superfood powders & cold-pressed oils from Bees Hub Farmland, Tamil Nadu. Retail & wholesale agricultural supply.",
    url: "https://beeshubfarmland.com",
    siteName: "BEES HUB FARMLAND PRIVATE LIMITED",
    images: [
      {
        url: "/images/beeshub-pure-forest-honey-spotlight.webp",
        width: 1200,
        height: 630,
        alt: "Bees Hub Farmland Pure Forest Honey and Agricultural Products",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bees Hub Farmland | Pure Honey & Organic Products India",
    description:
      "Farm-sourced honey, superfood powders, cold-pressed oils, and wholesale supply solutions from Kanyakumari, Tamil Nadu.",
    images: ["/images/beeshub-pure-forest-honey-spotlight.webp"],
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://beeshubfarmland.com"),
  verification: {
    google: "RwwexATWzKYmc7e3HZVKSzThktXuab_o-nqx51wbfBo",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${inter.variable}`}>
      <head>
        <link rel="icon" href="/favicon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/favicon.png" />
      </head>
      <body className="min-h-screen bg-white text-[#202820] font-sans antialiased flex flex-col justify-between">
        <PostHogInit />
        <ImpactAnalytics />
        {children}
      </body>
    </html>
  );
}
