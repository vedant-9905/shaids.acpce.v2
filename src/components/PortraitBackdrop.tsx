export const BLUE_GRID_GRADIENT =
  "linear-gradient(180deg, #f2f7ff 0%, #c6defc 24%, #4089e8 54%, #0d459c 80%, #031940 100%)";

const VERTICAL_GRID_POSITIONS = ["25%", "50%", "75%"] as const;
const HORIZONTAL_GRID_POSITIONS = ["20%", "40%", "60%", "80%"] as const;

/**
 * Shared dotted blueprint grid + subtle bottom vignette + top-left precision pin
 * matching the SharpLink leadership portrait frame.
 */
export function PortraitBackdrop({
  tone = "blue-grid",
}: {
  tone?: "blue-grid" | "light-grid";
}) {
  const isBlue = tone === "blue-grid";
  const strokeColor = isBlue
    ? "rgba(3, 18, 52, 0.42)"
    : "rgba(10, 20, 38, 0.2)";

  return (
    <>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-0"
        preserveAspectRatio="none"
      >
        {VERTICAL_GRID_POSITIONS.map((pos) => (
          <line
            key={`v-${pos}`}
            x1={pos}
            y1="0%"
            x2={pos}
            y2="100%"
            stroke={strokeColor}
            strokeWidth="1"
            strokeDasharray="1 4"
          />
        ))}
        {HORIZONTAL_GRID_POSITIONS.map((pos) => (
          <line
            key={`h-${pos}`}
            x1="0%"
            y1={pos}
            x2="100%"
            y2={pos}
            stroke={strokeColor}
            strokeWidth="1"
            strokeDasharray="1 4"
          />
        ))}
      </svg>

      {isBlue && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#031538]/45 via-transparent to-transparent"
        />
      )}

      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-[#0e76ff] z-20"
      />
    </>
  );
}
