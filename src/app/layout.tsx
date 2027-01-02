import type { Metadata, Viewport } from "next";
import { Archivo, Archivo_Narrow } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import SmoothScroll from "@/components/SmoothScroll";
import Footer from "@/components/Footer";
import OverlayScrollbar from "@/components/OverlayScrollbar";
import VercelTelemetry from "@/components/VercelTelemetry";
import { ContentProvider } from "@/context/content-context";
import { getCachedPublicContent } from "@/lib/server-content";
import { Toaster } from "sonner";
import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const archivoNarrow = Archivo_Narrow({
  subsets: ["latin"],
  variable: "--font-archivo-narrow",
  weight: ["400", "500", "700"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eaf1f7" },
    { media: "(prefers-color-scheme: dark)", color: "#02040a" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "SHAIDS",
    statusBarStyle: "black-translucent",
  },
  formatDetection: {
    telephone: false,
  },
  title: {
    default: SITE_NAME,
    template: "%s | SHAIDS ACPCE",
  },
  description: DEFAULT_DESCRIPTION,
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    url: SITE_URL,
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
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    images: [`${SITE_URL}/og-image.jpg`],
  },
};

const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: "SHAIDS - Department of Artificial Intelligence & Data Science, ACPCE",
  url: SITE_URL,
  logo: `${SITE_URL}/images/shaids-logo.png`,
  sameAs: [
    "https://instagram.com/shaids_acpce/",
    "https://www.linkedin.com/company/shaids-acpce",
  ],
  parentOrganization: {
    "@type": "CollegeOrUniversity",
    name: "A. C. Patil College of Engineering",
    url: "https://acpce.ac.in",
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Navi Mumbai",
    addressRegion: "Maharashtra",
    addressCountry: "IN",
  },
  department: "Artificial Intelligence & Data Science",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialData = await getCachedPublicContent();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const hasSupabasePreconnect =
    Boolean(supabaseUrl) && supabaseUrl !== "https://your-project-ref.supabase.co";

  return (
    <html
      lang="en"
      className={`${archivo.variable} ${archivoNarrow.variable} antialiased dark`}
      suppressHydrationWarning
    >
      <head>
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="anonymous" />
        {hasSupabasePreconnect && supabaseUrl && (
          <>
            <link rel="dns-prefetch" href={supabaseUrl} />
            <link rel="preconnect" href={supabaseUrl} crossOrigin="anonymous" />
          </>
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(ORGANIZATION_JSON_LD).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body className="min-h-dvh flex flex-col" suppressHydrationWarning>
        <ContentProvider initialData={initialData}>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-[max(0.75rem,env(safe-area-inset-top))] focus:left-[max(0.75rem,env(safe-area-inset-left))] focus:z-[2000] focus:px-4 focus:py-2 focus:bg-[#0e76ff] focus:text-white focus:font-mono focus:text-xs"
          >
            Skip to content
          </a>
          <SmoothScroll>
            <Header />
            <OverlayScrollbar />
            <main id="main-content" className="flex-grow">
              {children}
            </main>
            <Footer />
          </SmoothScroll>
          <Toaster
            position="top-right"
            theme="dark"
            richColors
            offset={{ top: "max(16px, env(safe-area-inset-top))", right: "max(16px, env(safe-area-inset-right))" }}
            mobileOffset={{ top: "max(12px, env(safe-area-inset-top))", left: "12px", right: "12px" }}
          />
          <VercelTelemetry />
        </ContentProvider>
      </body>
    </html>
  );
}
