import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import { BLUE_GRID_GRADIENT, PortraitBackdrop } from "@/components/PortraitBackdrop";

interface SharpLinkPersonCardProps {
  name: string;
  role: string;
  imageSrc?: string;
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
  const cleanSrc = imageSrc?.trim() || "";
  const isDataUrl = cleanSrc.startsWith("data:");
  const isBlue = tone === "blue-grid";

  return (
    <article className="flex flex-col h-full group">
      {/* 3:4 Monochrome Portrait on Dotted Blueprint Grid */}
      <Link
        href={href}
        aria-label={`View profile for ${name}`}
        className="relative w-full aspect-[3/4] overflow-hidden block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
        style={
          isBlue
            ? { background: BLUE_GRID_GRADIENT }
            : { backgroundColor: "#f6f8fb" }
        }
      >
        {/* Monochrome Portrait (transitions cleanly to color on hover) */}
        {cleanSrc && (
          <Image
            src={cleanSrc}
            alt={name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 22vw"
            unoptimized={isDataUrl}
            className="relative z-10 object-cover grayscale contrast-105 brightness-105 group-hover:grayscale-0 group-hover:scale-[1.03] transition-[filter,transform] duration-500"
            style={{ objectPosition }}
          />
        )}

        <PortraitBackdrop tone={tone} />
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
