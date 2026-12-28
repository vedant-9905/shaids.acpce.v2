"use client";

import { useEffect, useRef, useState } from "react";

interface TextRevealProps {
  text: string;
  className?: string;
  textClassName?: string;
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "div" | "span";
  delay?: number;
  inline?: boolean;
  highlight?: boolean;
  highlightColor?: string;
}

export default function TextReveal({
  text,
  className = "",
  textClassName = "",
  as: Component = "h2",
  delay = 0.12,
  highlight = true,
  highlightColor = "rgba(14, 118, 255, 0.28)",
}: TextRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!highlight) return;
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      const id = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [highlight]);

  const highlightStyle = highlight
    ? ({
        "--highlight-color": highlightColor,
        "--highlight-delay": `${delay}s`,
      } as React.CSSProperties)
    : undefined;

  return (
    <Component
      ref={ref as unknown as React.Ref<HTMLHeadingElement>}
      className={`text-reveal ${className}`}
    >
      {highlight ? (
        <span
          className={`highlight-text-band ${visible ? "is-visible" : ""}`}
          style={highlightStyle}
        >
          {textClassName ? <span className={textClassName}>{text}</span> : text}
        </span>
      ) : textClassName ? (
        <span className={textClassName}>{text}</span>
      ) : (
        text
      )}
    </Component>
  );
}
