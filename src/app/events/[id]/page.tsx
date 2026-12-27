"use client";

import { use, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight, Download, Share2 } from "lucide-react";
import PageAtmosphericBackdrop from "@/components/PageAtmosphericBackdrop";
import ScrollTextReveal from "@/components/ScrollTextReveal";
import { DetailLoadingState, DetailNotFoundState } from "@/components/DetailStateCards";
import { isEventCompleted, useContent } from "@/context/content-context";
import { SITE_URL } from "@/lib/seo";
import { formatDisplayDate, sanitizeSafeUrl } from "@/lib/utils";

const ImageLightbox = dynamic(() => import("@/components/ImageLightbox"), { ssr: false });
const ShareModal = dynamic(() => import("@/components/ShareModal"), { ssr: false });

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { events, loading, synced } = useContent();
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);
  const [shareOpen, setShareOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const event = events.find((e) => e.id === id);

  if (!event && (loading || !synced)) {
    return <DetailLoadingState message="Loading event details..." />;
  }

  if (!event) {
    return (
      <DetailNotFoundState
        title="Event Not Found"
        description="The requested event ID does not exist in the SHAIDS database."
        backHref="/events"
        backLabel="BACK TO EVENTS"
      />
    );
  }

  const completed = isEventCompleted(event);
  const safeBrochureUrl = sanitizeSafeUrl(event.brochure_url);
  const safeRegistrationUrl = sanitizeSafeUrl(event.registration_url);
  const galleryImages = (event.gallery_images || []).filter(Boolean);
  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  const eventJsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.description,
    startDate: event.date,
    ...(event.end_date ? { endDate: event.end_date } : {}),
    eventStatus: completed
      ? "https://schema.org/EventCompleted"
      : "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: event.location,
      address: "A. C. Patil College of Engineering, Kharghar, Navi Mumbai, MH, India",
    },
    ...(event.image_url && !event.image_url.startsWith("data:")
      ? { image: [event.image_url] }
      : {}),
    organizer: {
      "@type": "Organization",
      name: event.organizer || "SHAIDS — Department of AI & Data Science, ACPCE",
      url: SITE_URL,
    },
  };

  return (
    <div
      className="relative w-full min-h-dvh overflow-x-clip bg-[#000000] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-0 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-7"
      data-theme="dark"
    >
      <PageAtmosphericBackdrop />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(eventJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto">
        <header className="pb-12 md:pb-16 border-b border-dotted border-white/[0.16]">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#8a98ab] hover:text-white transition-colors mb-6 focus-visible:outline-none focus-visible:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            BACK TO EVENTS &amp; FESTS
          </Link>

          <h1
            className="font-sans font-normal tracking-[-0.04em] leading-[0.98] text-white max-w-5xl"
            style={{ fontSize: "clamp(2.25rem, 6.2vw, 4.5rem)" }}
          >
            {event.title}
          </h1>
          <p className="mt-4 text-[17px] md:text-[20px] text-[#b9cde6]/80 max-w-3xl leading-[1.45]">
            {event.description}
          </p>
          <p className="mt-4 font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#9aa9bc] tabular-nums">
            {event.type || "TECHNICAL"}
            {event.category ? ` · ${event.category}` : ""} ·{" "}
            {formatDisplayDate(event.date, event.end_date, "MMMM d, yyyy")}
          </p>
        </header>

        {/* Unboxed Asymmetric Layout matching /staff */}
        <section className="py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-8 border-b border-dotted border-white/[0.16]">
          {/* Left Rail: Event Metadata */}
          <aside className="lg:col-span-3 space-y-6">
            <div>
              <h2 className="font-sans text-[22px] md:text-[26px] font-normal tracking-[-0.025em] text-white">
                Event Details
              </h2>
              <p className="font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#8a98ab] mt-1">
                {completed
                  ? "Concluded"
                  : event.has_registration
                    ? "Open for Registrations"
                    : "Open Entry"}
              </p>
            </div>

            <dl className="divide-y divide-dotted divide-white/[0.14] font-mono text-[11px] uppercase tracking-[1.1px]">
              <div className="py-3.5 first:pt-0">
                <dt className="text-[#8a98ab] text-[10px]">Date</dt>
                <dd className="text-white mt-1 tabular-nums normal-case text-[13px] font-sans tracking-normal">
                  {formatDisplayDate(event.date, event.end_date, "MMMM d, yyyy")}
                </dd>
              </div>
              {event.time && (
                <div className="py-3.5">
                  <dt className="text-[#8a98ab] text-[10px]">Time</dt>
                  <dd className="text-white mt-1 normal-case text-[13px] font-sans tracking-normal">
                    {event.time}
                  </dd>
                </div>
              )}
              <div className="py-3.5">
                <dt className="text-[#8a98ab] text-[10px]">Venue</dt>
                <dd className="text-white mt-1 normal-case text-[13px] font-sans tracking-normal">
                  {event.location}
                </dd>
              </div>
              {event.organizer && (
                <div className="py-3.5">
                  <dt className="text-[#8a98ab] text-[10px]">Organizer</dt>
                  <dd className="text-white mt-1 normal-case text-[13px] font-sans tracking-normal">
                    {event.organizer}
                  </dd>
                </div>
              )}
            </dl>

            <div className="flex flex-col items-start gap-[2px]">
              {!completed && event.has_registration && safeRegistrationUrl && (
                <a
                  href={safeRegistrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-[2px] min-h-[34px] group/btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                >
                  <span className="h-[34px] px-4 bg-[#1a2029] group-hover/btn:bg-[#27303f] transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-white">
                    REGISTER ONLINE
                  </span>
                  <span className="w-[34px] h-[34px] bg-[#1a2029] group-hover/btn:bg-[#0e76ff] transition-colors flex items-center justify-center text-white shrink-0">
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </a>
              )}
              {safeBrochureUrl && (
                <a
                  href={safeBrochureUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-[2px] min-h-[34px] group/pdf focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                >
                  <span className="h-[34px] px-4 bg-[#1a2029] group-hover/pdf:bg-[#27303f] transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-white">
                    DOWNLOAD PDF
                  </span>
                  <span className="w-[34px] h-[34px] bg-[#1a2029] group-hover/pdf:bg-[#0e76ff] transition-colors flex items-center justify-center text-white shrink-0">
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </a>
              )}
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="inline-flex items-center gap-[2px] min-h-[34px] group/share cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
              >
                <span className="h-[34px] px-4 bg-[#1a2029] group-hover/share:bg-[#27303f] transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-white">
                  SHARE EVENT
                </span>
                <span className="w-[34px] h-[34px] bg-[#1a2029] group-hover/share:bg-[#0e76ff] transition-colors flex items-center justify-center text-white shrink-0">
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>
            </div>
          </aside>

          {/* Right Column: Cover, Overview & Gallery */}
          <div className="lg:col-span-9 space-y-12">
            {event.image_url && (
              <div className="relative overflow-hidden aspect-[16/9] bg-[#080d1a]">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-[#0e76ff] z-10"
                />
                <Image
                  src={event.image_url}
                  alt={event.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 72vw"
                  className="object-cover"
                  priority
                  unoptimized={event.image_url.startsWith("data:")}
                />
              </div>
            )}

            <div className="space-y-3 pt-5 border-t border-dotted border-white/[0.16]">
              <h3 className="font-sans text-[19px] font-medium tracking-[-0.02em] text-white">
                About the Event
              </h3>
              <div className="text-[15px] text-[#b9cde6]/80 leading-[1.7] whitespace-pre-wrap max-w-3xl">
                {event.long_description ||
                  event.description ||
                  "Join us for an exciting deep dive into this topic."}
              </div>
            </div>

            {galleryImages.length > 0 && (
              <div className="space-y-5 pt-5 border-t border-dotted border-white/[0.16]">
                <div className="flex justify-between items-baseline gap-4">
                  <h3 className="font-sans text-[19px] font-medium tracking-[-0.02em] text-white">
                    Highlights &amp; Gallery
                  </h3>
                  <span className="font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#8a98ab] tabular-nums">
                    {galleryImages.length}
                  </span>
                </div>

                <div className="relative overflow-hidden aspect-[16/9] bg-[#080d1a]">
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="relative w-full h-full block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                    aria-label="Open full-screen event photo gallery"
                  >
                    <Image
                      src={galleryImages[activeGalleryIndex % galleryImages.length]}
                      alt={`Highlight ${activeGalleryIndex + 1}`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 72vw"
                      className="object-cover"
                      unoptimized={Boolean(
                        galleryImages[activeGalleryIndex % galleryImages.length]?.startsWith("data:")
                      )}
                    />
                  </button>
                  {galleryImages.length > 1 && (
                    <div className="absolute bottom-4 right-4 flex gap-[2px] font-mono text-[10.5px] uppercase tracking-[1.2px] z-10">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveGalleryIndex((prev) =>
                            prev > 0 ? prev - 1 : galleryImages.length - 1
                          )
                        }
                        className="h-[34px] px-3.5 bg-[#1a2029]/90 backdrop-blur-sm text-white hover:bg-[#0e76ff] transition-colors cursor-pointer"
                      >
                        PREV
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveGalleryIndex((prev) => (prev + 1) % galleryImages.length)
                        }
                        className="h-[34px] px-3.5 bg-[#1a2029]/90 backdrop-blur-sm text-white hover:bg-[#0e76ff] transition-colors cursor-pointer"
                      >
                        NEXT
                      </button>
                    </div>
                  )}
                </div>

                {galleryImages.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    {galleryImages.map((imgUrl, idx) => (
                      <button
                        key={`${imgUrl}-${idx}`}
                        type="button"
                        onClick={() => setActiveGalleryIndex(idx)}
                        className={`relative w-20 h-12 shrink-0 overflow-hidden cursor-pointer transition-opacity ${
                          idx === activeGalleryIndex % galleryImages.length
                            ? "ring-1 ring-[#0e76ff] opacity-100"
                            : "opacity-50 hover:opacity-100"
                        }`}
                        aria-label={`Select gallery image ${idx + 1}`}
                      >
                        <Image
                          src={imgUrl}
                          alt={`Thumbnail ${idx + 1}`}
                          fill
                          sizes="80px"
                          className="object-cover"
                          unoptimized={imgUrl.startsWith("data:")}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <div className="pt-8 pb-4">
          <ScrollTextReveal
            tone="dark"
            text="Every session, hackathon, and showcase builds practical confidence beyond the classroom at ACPCE."
          />
        </div>
      </div>

      {shareOpen && (
        <ShareModal
          isOpen={shareOpen}
          onClose={() => setShareOpen(false)}
          title={event.title}
          description={event.description}
          url={shareUrl}
        />
      )}

      {lightboxOpen && galleryImages.length > 0 && (
        <ImageLightbox
          isOpen={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          images={galleryImages}
          initialIndex={activeGalleryIndex}
          title={event.title}
        />
      )}
    </div>
  );
}
