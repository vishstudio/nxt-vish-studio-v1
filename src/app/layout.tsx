import type { Metadata } from "next";
import { Prompt } from "next/font/google";
import "./globals.css";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "../lib/seo";
import { getHomePage, getSiteSettings } from "../lib/content";
import { AppShell } from "./AppShell";
import { GoogleAnalytics } from "../components/google-analytics";
import { MicrosoftClarity } from "../components/microsoft-clarity/microsoft-clarity";

const prompt = Prompt({
  subsets: ["latin"],
  weight: ["300", "400", "900"],
  display: "swap",
  variable: "--font-logo",
});

// Site-wide defaults, all editable in Tina (Home > SEO and Site Settings > Business details).
const { seo } = getHomePage();
const { business } = getSiteSettings();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: seo.title,
  description: seo.description,
  keywords: business.keywords,
  alternates: { canonical: "./" },
  robots: { index: true, follow: true },
  icons: {
    icon: [{ url: "/assets/favicon.png", type: "image/png" }],
    apple: "/assets/icon.svg",
    shortcut: "/assets/favicon.png",
  },
  openGraph: {
    title: seo.title,
    description: seo.description,
    siteName: SITE_NAME,
    type: "website",
    locale: "en_MU",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: { card: "summary_large_image", images: [DEFAULT_OG_IMAGE] },
};

const RootLayout = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return (
    <html lang="en" suppressHydrationWarning style={{ backgroundColor: "#000000", color: "#ffffff" }}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Alien+Block&family=Google+Sans:ital,opsz,wght@0,17..18,400..700;1,17..18,400..700&family=Outfit:wght@100..900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        suppressHydrationWarning
        className={prompt.variable}
        style={{ backgroundColor: "#000000", color: "#ffffff", overflowX: "clip" }}
      >
        <GoogleAnalytics />
        <MicrosoftClarity />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}

export default RootLayout;
