"use client";

interface FilterStripOption {
  id: string;
  label: string;
}

interface FilterStripProps {
  options: readonly FilterStripOption[];
  selectedId: string;
  onSelect: (id: string) => void;
  ariaLabel: string;
  theme?: "dark" | "light";
}

/**
 * Joined rolling frosted button strip matching `Header.tsx` and `AcademicYearSelector.tsx`
 * (`.ui-button > .btn-secondary`, 2px gap, `#0e76ff` active square pin).
 */
export default function FilterStrip({
  options,
  selectedId,
  onSelect,
  ariaLabel,
  theme = "dark",
}: FilterStripProps) {
  const isLight = theme === "light";

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-[2px] max-w-full"
    >
      {options.map((opt) => {
        const active = selectedId === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onSelect(opt.id)}
            aria-pressed={active}
            className="ui-button secondary allow-parent-hover shrink-0"
          >
            <div
              className={`content btn-secondary ${
                isLight
                  ? active
                    ? "theme-light !text-[#0a1426] !bg-[rgba(10,20,38,0.16)]"
                    : "theme-light !text-[#0a1426]/85"
                  : active
                    ? "theme-dark !text-white !bg-[rgba(238,238,240,0.16)]"
                    : "theme-dark !text-white/75"
              }`}
            >
              <div className="btn-content">
                <span className="flex items-center justify-center gap-1.5">
                  {active && (
                    <span
                      className="w-1.5 h-1.5 bg-[#0e76ff] rounded-[1px] inline-block shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span>{opt.label}</span>
                </span>
                <span className="flex items-center justify-center gap-1.5">
                  {active && (
                    <span
                      className="w-1.5 h-1.5 bg-[#0e76ff] rounded-[1px] inline-block shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span>{opt.label}</span>
                </span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
