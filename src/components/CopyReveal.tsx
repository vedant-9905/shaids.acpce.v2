"use client";

import { useEffect, useRef, useState } from "react";

interface CopyRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: "p" | "div";
}

export default function CopyReveal({
  children,
  className = "",
  delay = 0,
  as: Component = "p",
}: CopyRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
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
      { threshold: 0.12 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Component
      ref={ref as unknown as React.Ref<HTMLParagraphElement>}
      className={`copy-reveal ${visible ? "is-visible" : ""} ${className}`}
      style={{ "--reveal-delay": `${delay}s` } as React.CSSProperties}
    >
      {children}
    </Component>
  );
}
