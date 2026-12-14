import type { Metadata } from "next";
import type { PageSeo } from "./content";

export const SITE_URL = "https://vish.studio";
export const SITE_NAME = "VISH Studio";
/** Default social share image (absolute URL is built from `metadataBase`). */
export const DEFAULT_OG_IMAGE = "/uploads/assets/img/services-hero.jpg";

/**
 * Builds route metadata from a page document's CMS-managed `seo` object.
 * The canonical URL is resolved per route by the root layout (`alternates.canonical: "./"`).
 */
export const toMetadata = (seo?: Partial<PageSeo>): Metadata => ({
  ...(seo?.title ? { title: seo.title } : {}),
  ...(seo?.description ? { description: seo.description } : {}),
  openGraph: {
    ...(seo?.title ? { title: seo.title } : {}),
    ...(seo?.description ? { description: seo.description } : {}),
    siteName: SITE_NAME,
    type: "website",
    locale: "en_MU",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    ...(seo?.title ? { title: seo.title } : {}),
    ...(seo?.description ? { description: seo.description } : {}),
    images: [DEFAULT_OG_IMAGE],
  },
});
