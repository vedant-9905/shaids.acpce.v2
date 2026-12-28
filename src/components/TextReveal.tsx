"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

interface ScrambleState {
  startAt: number;
  endAt: number;
  nextSwap: number;
  glyph: string;
}

interface TextRevealProps {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "div" | "span";
  delay?: number;
  enableScramble?: boolean;
  inline?: boolean;
  radius?: number;
  duration?: number;
  speed?: number;
  scrambleChars?: string;
  scrambleColor?: string;
  clickBurst?: boolean;
}

export default function TextReveal({
  text,
  className = "",
  as: Component = "h2",
  enableScramble = true,
  inline = false,
  radius = 100,
  duration = 1.2,
  speed = 0.5,
  scrambleChars = ".:",
  scrambleColor = "",
  clickBurst = true,
}: TextRevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldScramble = enableScramble && !prefersReducedMotion && scrambleChars.length > 0;

  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const statesRef = useRef<Map<number, ScrambleState>>(new Map());
  const rafIdRef = useRef<number>(0);

  const [glyphOverrides, setGlyphOverrides] = useState<Record<number, string>>({});

  const wordData = useMemo(() => {
    const splitWords = text.split(" ");
    return splitWords.map((word, i) => {
      const startIndex = splitWords.slice(0, i).reduce((acc, w) => acc + w.length + 1, 0);
      return { word, startIndex };
    });
  }, [text]);

  const swapIntervalMs = useMemo(() => {
    const clampedSpeed = Math.min(Math.max(speed, 0.05), 1);
    return Math.max(24, Math.round(105 - clampedSpeed * 80));
  }, [speed]);

  const pickGlyph = useCallback(
    (previous?: string) => {
      if (scrambleChars.length === 1) return scrambleChars[0];
      let next = scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
      if (next === previous) {
        const altIndex =
          (scrambleChars.indexOf(previous) + 1 + Math.floor(Math.random() * (scrambleChars.length - 1))) %
          scrambleChars.length;
        next = scrambleChars[altIndex];
      }
      return next;
    },
    [scrambleChars]
  );

  const stopLoop = useCallback(() => {
    if (rafIdRef.current) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = 0;
    }
  }, []);

  const runLoop = useCallback(() => {
    if (rafIdRef.current) return;

    const tick = (now: number) => {
      const states = statesRef.current;
      let changed = false;
      const nextOverrides: Record<number, string> = {};

      for (const [index, state] of states.entries()) {
        if (now >= state.endAt) {
          states.delete(index);
          changed = true;
          continue;
        }

        if (now < state.startAt) {
          continue;
        }

        if (now >= state.nextSwap || !state.glyph) {
          state.glyph = pickGlyph(state.glyph);
          state.nextSwap = now + swapIntervalMs;
          changed = true;
        }

        nextOverrides[index] = state.glyph;
      }

      if (changed) {
        setGlyphOverrides(nextOverrides);
      }

      if (states.size > 0) {
        rafIdRef.current = window.requestAnimationFrame(tick);
      } else {
        rafIdRef.current = 0;
      }
    };

    rafIdRef.current = window.requestAnimationFrame(tick);
  }, [pickGlyph, swapIntervalMs]);

  useEffect(() => {
    const states = statesRef.current;
    return () => {
      stopLoop();
      states.clear();
    };
  }, [stopLoop]);

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (!shouldScramble || event.pointerType === "touch") return;

      const now = performance.now();
      const states = statesRef.current;
      let triggered = false;

      charRefs.current.forEach((el, index) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(event.clientX - cx, event.clientY - cy);

        if (dist <= radius) {
          const proximity = 1 - dist / radius;
          const charDurationMs = Math.max(160, duration * 1000 * proximity);
          const existing = states.get(index);
          if (existing) {
            existing.startAt = Math.min(existing.startAt, now);
            existing.endAt = Math.max(existing.endAt, now + charDurationMs);
          } else {
            states.set(index, {
              startAt: now,
              endAt: now + charDurationMs,
              nextSwap: now,
              glyph: "",
            });
          }
          triggered = true;
        }
      });

      if (triggered) {
        runLoop();
      }
    },
    [duration, radius, runLoop, shouldScramble]
  );

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      if (!shouldScramble || !clickBurst) return;

      const now = performance.now();
      const states = statesRef.current;
      let triggered = false;

      charRefs.current.forEach((el, index) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(event.clientX - cx, event.clientY - cy);
        const startAt = now + dist * 1.4;
        const endAt = startAt + Math.max(240, duration * 550);
        const existing = states.get(index);

        if (existing) {
          existing.startAt = Math.min(existing.startAt, startAt);
          existing.endAt = Math.max(existing.endAt, endAt);
        } else {
          states.set(index, {
            startAt,
            endAt,
            nextSwap: startAt,
            glyph: "",
          });
        }
        triggered = true;
      });

      if (triggered) {
        runLoop();
      }
    },
    [clickBurst, duration, runLoop, shouldScramble]
  );

  return (
    <Component
      className={`text-reveal ${className}`}
      onPointerMove={shouldScramble ? handlePointerMove : undefined}
      onClick={shouldScramble && clickBurst ? handleClick : undefined}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className={inline ? "inline" : "inline-block"}>
        {wordData.map(({ word, startIndex }, wordIndex) => {
          const wordChars = word.split("");

          return (
            <span key={wordIndex} className="inline-block whitespace-nowrap mr-[0.3em]">
              {wordChars.map((char, charIndex) => {
                const charIdx = startIndex + charIndex;
                const activeGlyph = shouldScramble ? glyphOverrides[charIdx] : undefined;
                const isScrambling = Boolean(activeGlyph);

                return (
                  <span
                    key={charIndex}
                    ref={(el) => {
                      charRefs.current[charIdx] = el;
                    }}
                    className="relative inline-block"
                  >
                    <span className={isScrambling ? "opacity-0" : undefined}>{char}</span>
                    {isScrambling && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-visible"
                        style={scrambleColor ? { color: scrambleColor } : undefined}
                      >
                        {activeGlyph}
                      </span>
                    )}
                  </span>
                );
              })}
            </span>
          );
        })}
      </span>
    </Component>
  );
}
