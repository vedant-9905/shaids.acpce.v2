import type { Metadata } from "next";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://shaids-acpce.org"
).replace(/\/+$/, "");

export const SITE_NAME = "SHAIDS | Student Hub for AI & Data Science - ACPCE";
export const DEFAULT_DESCRIPTION =
  "Official digital platform for the Department of Artificial Intelligence & Data Science at A. C. Patil College of Engineering, Navi Mumbai.";

interface PageMetadataOptions {
  title: string;
  description?: string;
  path: string;
  noIndex?: boolean;
}

/**
 * Builds consistent canonical, OpenGraph, and Twitter metadata for App Router pages.
 */
export function buildPageMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path,
  noIndex = false,
}: PageMetadataOptions): Metadata {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${SITE_URL}${normalizedPath}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | SHAIDS ACPCE`,
      description,
      url: canonicalUrl,
      siteName: "SHAIDS ACPCE",
      type: "website",
      images: [
        {
          url: `${SITE_URL}/og-image.jpg`,
          width: 1200,
          height: 630,
          alt: "SHAIDS — Department of AI & Data Science, ACPCE",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | SHAIDS ACPCE`,
      description,
      images: [`${SITE_URL}/og-image.jpg`],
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
