import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";

interface SharpLinkPersonCardProps {
  name: string;
  role: string;
  imageSrc: string;
  href: string;
  tone: "light-grid" | "blue-grid";
  buttonLabel?: string;
  objectPosition?: string;
}

/**
 * Unboxed editorial portrait card modeled directly on sharplink.com/about
 * (Board of Directors = light-grid, Leadership = blue-grid).
 */
export default function SharpLinkPersonCard({
  name,
  role,
  imageSrc,
  href,
  tone,
  buttonLabel = "READ BIO",
  objectPosition = "50% 20%",
}: SharpLinkPersonCardProps) {
  const isDataUrl = imageSrc.startsWith("data:");
  const isBlue = tone === "blue-grid";

  return (
    <article className="flex flex-col h-full group">
      {/* Square Monochrome Portrait on Dotted Blueprint Grid */}
      <Link
        href={href}
        aria-label={`View profile for ${name}`}
        className="relative w-full aspect-square overflow-hidden block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
        style={
          isBlue
            ? {
                background:
                  "linear-gradient(180deg, #dcebff 0%, #7cb2ef 46%, #0d449b 100%)",
              }
            : {
                backgroundColor: "#f6f8fb",
              }
        }
      >
        {/* Dotted Grid Layer Behind Portrait */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            backgroundImage: isBlue
              ? "linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)"
              : "linear-gradient(to right, rgba(10,20,38,0.11) 1px, transparent 1px), linear-gradient(to bottom, rgba(10,20,38,0.11) 1px, transparent 1px)",
            backgroundSize: "20% 20%",
          }}
        />

        {/* Monochrome Portrait (transitions cleanly to color on hover) */}
        <Image
          src={imageSrc}
          alt={name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 22vw"
          unoptimized={isDataUrl}
          className="relative z-10 object-cover grayscale contrast-105 brightness-105 group-hover:grayscale-0 group-hover:scale-[1.03] transition-[filter,transform] duration-500"
          style={{ objectPosition }}
        />

        {/* Subtle blue edge tint for blue-grid harmony */}
        {isBlue && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#083072]/35 via-transparent to-transparent"
          />
        )}

        {/* Sharp #0e76ff Top-Left Precision Pin */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-[#0e76ff] z-20"
        />
      </Link>

      {/* Unboxed Identity & Joined READ BIO | + Control */}
      <div className="pt-4 flex flex-col flex-1 justify-between">
        <div>
          <Link
            href={href}
            className="block focus-visible:outline-none focus-visible:underline"
          >
            <h3 className="font-sans text-[19px] font-medium tracking-[-0.02em] leading-snug text-white group-hover:text-[#9ec5ff] transition-colors">
              {name}
            </h3>
          </Link>
          <p className="font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#9aa9bc] mt-1 leading-relaxed line-clamp-2">
            {role}
          </p>
        </div>

        <div className="pt-5 mt-auto">
          <Link
            href={href}
            className="inline-flex items-center gap-[2px] min-h-[34px] group/btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
          >
            <span className="h-[34px] px-4 bg-[#1a2029] group-hover/btn:bg-[#27303f] transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-white">
              {buttonLabel}
            </span>
            <span className="w-[34px] h-[34px] bg-[#1a2029] group-hover/btn:bg-[#0e76ff] transition-colors flex items-center justify-center text-white shrink-0">
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}
