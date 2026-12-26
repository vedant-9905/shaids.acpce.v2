import type { Metadata } from "next";
import { sanitizeSafeUrl } from "./utils";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://shaids-acpce-v2.vercel.app"
).replace(/\/+$/, "");

export const SITE_NAME = "SHAIDS | Student Hub for AI & Data Science - ACPCE";
export const DEFAULT_DESCRIPTION =
  "Official digital platform for the Department of Artificial Intelligence & Data Science at A. C. Patil College of Engineering, Navi Mumbai.";

interface PageMetadataOptions {
  title: string;
  description?: string;
  path: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  noIndex?: boolean;
}

/**
 * Builds consistent canonical, OpenGraph, and Twitter metadata for App Router pages.
 */
export function buildPageMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path,
  ogTitle,
  ogDescription,
  ogImage,
  noIndex = false,
}: PageMetadataOptions): Metadata {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${SITE_URL}${normalizedPath}`;
  const resolvedOgTitle = ogTitle || `${title} | SHAIDS ACPCE`;
  const resolvedOgDescription = ogDescription || description;
  const safeCustomImage = sanitizeSafeUrl(ogImage);
  const resolvedImage =
    safeCustomImage && (safeCustomImage.startsWith("https://") || safeCustomImage.startsWith("/"))
      ? {
          url: safeCustomImage.startsWith("/") ? `${SITE_URL}${safeCustomImage}` : safeCustomImage,
          alt: resolvedOgTitle,
        }
      : {
          url: `${SITE_URL}/og-image.jpg`,
          width: 1200,
          height: 630,
          alt: "SHAIDS — Department of AI & Data Science, ACPCE",
        };

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: resolvedOgTitle,
      description: resolvedOgDescription,
      url: canonicalUrl,
      siteName: "SHAIDS ACPCE",
      locale: "en_US",
      type: "website",
      images: [resolvedImage],
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedOgTitle,
      description: resolvedOgDescription,
      images: [resolvedImage.url],
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}
