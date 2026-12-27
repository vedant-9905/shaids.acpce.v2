"use client";

import { use, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Download,
  ExternalLink,
  MapPin,
  Share2,
  ShieldCheck,
} from "lucide-react";
import TextReveal from "@/components/TextReveal";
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
      className="w-full min-h-dvh bg-[#02040a] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-24 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-8"
      data-theme="dark"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(eventJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div className="layout-block max-w-6xl mx-auto space-y-10">
        <Link
          href="/events"
          className="inline-flex items-center gap-2 font-mono text-xs text-[#a3a3a3] hover:text-[#0e76ff] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> BACK TO EVENTS HUB
        </Link>

        {/* Hero Section */}
        <div className="border-b border-[#262626] pb-8 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="mono-small bg-[#0e76ff] text-white px-3 py-1 text-[10px] uppercase font-bold">
              {event.type || "TECHNICAL"}
            </span>
            {event.category && (
              <span className="mono-small border border-[#262626] bg-[#080d1a] text-[#a3a3a3] px-3 py-1 text-[10px] uppercase font-bold">
                {event.category}
              </span>
            )}
            <span className="mono-small text-[#a3a3a3]">
              {formatDisplayDate(event.date, event.end_date, "MMMM d, yyyy")}
            </span>
          </div>

          <TextReveal
            text={event.title}
            as="h1"
            className="text-3xl md:text-6xl font-bold tracking-tighter leading-tight font-sans"
          />

          <p className="body-large text-[#a3a3a3] max-w-3xl font-medium leading-relaxed">
            {event.description}
          </p>
        </div>

        {/* Content & Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-10">
            {event.image_url && (
              <div className="card-frosted overflow-hidden border border-white/10 aspect-[16/9] relative">
                <Image
                  src={event.image_url}
                  alt={event.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover"
                  priority
                  unoptimized={event.image_url.startsWith("data:")}
                />
              </div>
            )}

            {/* About The Event */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold font-sans text-white border-b border-[#262626] pb-3">
                About the Event
              </h2>
              <div className="text-sm text-[#a3a3a3] leading-relaxed whitespace-pre-wrap font-sans">
                {event.long_description ||
                  event.description ||
                  "Join us for an exciting deep dive into this topic."}
              </div>
              {event.organizer && (
                <p className="text-xs font-mono text-[#a3a3a3] pt-2">
                  Organized by: <span className="text-white font-bold">{event.organizer}</span>
                </p>
              )}
            </div>

            {/* Event Snapshot Gallery */}
            {galleryImages.length > 0 && (
              <div className="space-y-4 pt-6 border-t border-[#262626]">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold font-sans text-white flex items-center gap-2">
                    <span className="w-2 h-2 bg-[#0e76ff]" /> Event Highlights &amp; Photo Gallery
                  </h3>
                  <span className="mono-small text-[#a3a3a3]">{galleryImages.length} PHOTOS</span>
                </div>

                <div className="card-frosted overflow-hidden border border-white/10 aspect-[16/9] relative">
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="relative w-full h-full block cursor-pointer"
                    aria-label="Open full-screen event photo gallery"
                  >
                    <Image
                      src={galleryImages[activeGalleryIndex % galleryImages.length]}
                      alt={`Highlight ${activeGalleryIndex + 1}`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 66vw"
                      className="object-cover"
                      unoptimized={Boolean(
                        galleryImages[activeGalleryIndex % galleryImages.length]?.startsWith("data:")
                      )}
                    />
                  </button>
                  {galleryImages.length > 1 && (
                    <div className="absolute bottom-4 right-4 flex gap-2 font-mono text-xs z-10">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveGalleryIndex((prev) =>
                            prev > 0 ? prev - 1 : galleryImages.length - 1
                          )
                        }
                        className="px-3 py-1 bg-black/80 text-white border border-white/20 hover:bg-[#0e76ff] cursor-pointer"
                      >
                        PREV
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveGalleryIndex((prev) => (prev + 1) % galleryImages.length)
                        }
                        className="px-3 py-1 bg-black/80 text-white border border-white/20 hover:bg-[#0e76ff] cursor-pointer"
                      >
                        NEXT
                      </button>
                    </div>
                  )}
                </div>

                {galleryImages.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {galleryImages.map((imgUrl, idx) => (
                      <button
                        key={`${imgUrl}-${idx}`}
                        type="button"
                        onClick={() => setActiveGalleryIndex(idx)}
                        className={`relative w-20 h-12 shrink-0 border overflow-hidden cursor-pointer ${
                          idx === activeGalleryIndex % galleryImages.length
                            ? "border-[#0e76ff]"
                            : "border-white/15 opacity-60 hover:opacity-100"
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

            {/* Official Event Brochure */}
            {safeBrochureUrl && (
              <div className="card-frosted p-6 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-6 h-6 text-[#0e76ff]" />
                  <div>
                    <h4 className="font-bold text-white text-sm">Official Event Brochure</h4>
                    <p className="text-xs text-[#a3a3a3]">
                      Download schedule, guidelines, and speaker details.
                    </p>
                  </div>
                </div>
                <a
                  href={safeBrochureUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 bg-[#0e76ff] text-white font-mono text-xs font-bold flex items-center gap-2 hover:bg-[#0062df] shrink-0"
                >
                  <Download className="w-4 h-4" /> DOWNLOAD PDF
                </a>
              </div>
            )}
          </div>

          {/* Right Metadata Sidebar */}
          <div>
            <div className="sticky top-32 card-frosted p-6 border border-white/10 has-pin has-pin--light space-y-6">
              <div className="mono-small text-[#0e76ff] font-bold border-b border-[#262626] pb-3">
                EVENT METADATA
              </div>

              <div className="space-y-4 font-mono text-xs">
                <div className="flex items-start gap-3">
                  <Calendar className="w-4 h-4 text-[#0e76ff] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[#a3a3a3] block text-[10px]">DATE</span>
                    <span className="text-white font-bold">
                      {formatDisplayDate(event.date, event.end_date, "MMMM d, yyyy")}
                    </span>
                  </div>
                </div>

                {event.time && (
                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-[#0e76ff] shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[#a3a3a3] block text-[10px]">TIME</span>
                      <span className="text-white font-bold">{event.time}</span>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#0e76ff] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[#a3a3a3] block text-[10px]">LOCATION / VENUE</span>
                    <span className="text-white font-bold">{event.location}</span>
                  </div>
                </div>
              </div>

              {/* Registration Status */}
              <div className="pt-4 border-t border-[#262626] space-y-3">
                {completed ? (
                  <div className="p-3 bg-[#080d1a] border border-[#262626] space-y-1">
                    <div className="mono-small text-[#a3a3a3] font-bold">Event Concluded</div>
                    <p className="text-xs text-[#a3a3a3]">
                      This event has concluded. Stay tuned for future editions.
                    </p>
                  </div>
                ) : event.has_registration ? (
                  <div className="space-y-3">
                    <div className="p-3 bg-[#080d1a] border border-[#0e76ff]/30 space-y-1">
                      <div className="mono-small text-[#0e76ff] font-bold">
                        Open for Registrations
                      </div>
                      <p className="text-xs text-[#a3a3a3]">
                        Limited slots available. Secure your spot now to confirm participation.
                      </p>
                    </div>
                    {safeRegistrationUrl ? (
                      <a
                        href={safeRegistrationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-3 bg-[#0e76ff] text-white font-mono text-xs font-bold flex items-center justify-center gap-2 hover:bg-[#0062df] transition-colors"
                      >
                        REGISTER ONLINE <ExternalLink className="w-4 h-4" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="w-full py-3 bg-[#080d1a] border border-[#262626] text-[#a3a3a3] font-mono text-xs font-bold cursor-not-allowed"
                      >
                        REGISTRATION LINK OPENING SOON
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="p-3 bg-[#080d1a] border border-[#262626] space-y-1">
                    <div className="mono-small text-emerald-400 font-bold">Open Entry</div>
                    <p className="text-xs text-[#a3a3a3]">
                      Free admission for all ACPCE students. No pre-registration required.
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShareOpen(true)}
                  className="w-full py-2.5 border border-[#262626] text-[#a3a3a3] hover:text-white font-mono text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Share2 className="w-4 h-4" /> SHARE EVENT DETAILS
                </button>
              </div>
            </div>
          </div>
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
