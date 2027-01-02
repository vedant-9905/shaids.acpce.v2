"use client";

import type { ReactNode } from "react";

interface AdminActionButtonProps {
  label: string;
  icon?: ReactNode;
  variant?: "primary" | "secondary";
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

/**
 * Standardized rolling `.ui-button` used across all `/admin` headers and toolbars.
 */
export function AdminActionButton({
  label,
  icon,
  variant = "primary",
  type = "button",
  disabled = false,
  onClick,
  className = "",
}: AdminActionButtonProps) {
  const isPrimary = variant === "primary";
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`ui-button ${isPrimary ? "primary" : "secondary"} allow-parent-hover ${
        icon ? "has-icon" : ""
      } shrink-0 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] ${className}`}
    >
      <span
        className={`content ${
          isPrimary ? "btn-primary theme-dark" : "btn-secondary theme-dark !backdrop-blur-none"
        }`}
      >
        <span className="btn-content">
          <span>{label}</span>
          <span>{label}</span>
        </span>
      </span>
      {icon && (
        <span
          className={`icon shrink-0 ${
            isPrimary ? "btn-accent" : "btn-secondary theme-dark !backdrop-blur-none"
          }`}
        >
          <span className="btn-icon-roll">
            <span>{icon}</span>
            <span>{icon}</span>
          </span>
        </span>
      )}
    </button>
  );
}

interface AdminSectionHeaderProps {
  title: string;
  count?: number;
  description?: string;
  actions?: ReactNode;
}

/**
 * Standardized architectural section header matching `AdminHeroNewsManager` and `AdminOverviewTab`.
 */
export function AdminSectionHeader({
  title,
  count,
  description,
  actions,
}: AdminSectionHeaderProps) {
  return (
    <div className="flex flex-wrap justify-between items-start gap-4 pb-5 border-b border-dotted border-white/[0.16]">
      <div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h2 className="font-sans text-2xl md:text-[26px] font-normal tracking-[-0.025em] text-white">
            {title}
          </h2>
          {typeof count === "number" && (
            <span className="px-2 py-0.5 bg-white/[0.08] font-mono text-[10.5px] font-semibold uppercase tracking-[1.2px] text-[#93c5fd] tabular-nums">
              {count}
            </span>
          )}
        </div>
        {description && (
          <p className="font-sans text-[14px] text-[#dce8f8]/82 leading-relaxed mt-1.5 max-w-3xl">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
