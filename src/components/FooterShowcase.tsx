"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

// Exact closed glyph contours for "SHAIDS" in Archivo SemiBold (600),
// fontSize 272, letterSpacing 2, baseline y=206, centered at x=600 (bbox x:92.5..1107.5, y:16.1..209.3).
const SHAIDS_PATH =
  "M170.5 209.3Q155 209.3 140.9 205.9Q126.8 202.5 115.9 195.3Q105 188 98.7 177.3Q92.5 166.6 92.5 151.9Q92.5 150.2 92.6 148.6Q92.8 147 92.8 146.2L128.4 146.2Q128.4 146.7 128.2 148.2Q128.1 149.7 128.1 150.8Q128.1 159.8 133.3 166.2Q138.4 172.5 148.2 175.9Q158 179.3 171.4 179.3Q180.3 179.3 187.3 178.3Q194.2 177.2 199.2 175.1Q204.3 173.1 207.5 170.2Q210.8 167.4 212.3 163.8Q213.8 160.3 213.8 156.2Q213.8 148.3 208.9 143.2Q204 138 195.7 134.5Q187.4 130.9 176.9 128.1Q166.5 125.2 155.4 122.2Q144.4 119.2 134 115Q123.5 110.8 115.2 104.8Q106.9 98.8 102 89.7Q97.1 80.6 97.1 67.8Q97.1 54.8 102.7 45Q108.3 35.2 118.5 28.8Q128.7 22.4 142.3 19.3Q155.9 16.1 171.9 16.1Q186.9 16.1 200.1 19.3Q213.2 22.4 223.3 29.1Q233.4 35.7 239.1 45.9Q244.8 56.1 244.8 70.3L244.8 73.5L209.7 73.5L209.7 70.8Q209.7 62.9 205 57.5Q200.2 52 191.6 49.1Q183.1 46.1 171.6 46.1Q159.4 46.1 150.7 48.4Q142 50.7 137.4 55.2Q132.7 59.7 132.7 66.2Q132.7 73 137.6 77.6Q142.5 82.2 150.8 85.5Q159.1 88.8 169.6 91.5Q180.1 94.2 191.1 97.3Q202.1 100.5 212.6 104.5Q223 108.6 231.3 114.7Q239.6 120.9 244.5 129.8Q249.4 138.8 249.4 151.3Q249.4 172.3 239.2 185.1Q229 197.8 211.2 203.6Q193.4 209.3 170.5 209.3Z" +
  "M319.7 206L284.3 206L284.3 19.4L319.7 19.4L319.7 95.3L406.7 95.3L406.7 19.4L442.1 19.4L442.1 206L406.7 206L406.7 125.8L319.7 125.8L319.7 206Z" +
  "M502.6 206L466.1 206L538.8 19.4L583.4 19.4L656.3 206L617.9 206L602.9 166.3L517.5 166.3L502.6 206Z" +
  "M547.5 85.8L528.7 136.4L591.5 136.4L572.8 85.8Q571.7 83.1 570.2 78.8Q568.7 74.6 567 69.6Q565.4 64.6 563.8 59.4Q562.1 54.2 560.8 50.1L559.4 50.1Q557.8 55.6 555.5 62.7Q553.2 69.7 551 76Q548.8 82.2 547.5 85.8Z" +
  "M715.6 206L680.3 206L680.3 19.4L715.6 19.4L715.6 206Z" +
  "M833.8 206L759 206L759 19.4L833.8 19.4Q862.1 19.4 882.2 29.5Q902.3 39.5 913.2 60.1Q924.1 80.6 924.1 112.7Q924.1 144.5 913.2 165.2Q902.3 185.9 882.2 195.9Q862.1 206 833.8 206Z" +
  "M794.4 49.6L794.4 175.8L833.8 175.8Q846.8 175.8 856.9 172Q867 168.2 873.8 160.7Q880.6 153.2 884.1 141.9Q887.6 130.7 887.6 115.7L887.6 110Q887.6 94.8 884.1 83.5Q880.6 72.2 873.8 64.7Q867 57.2 856.9 53.4Q846.8 49.6 833.8 49.6L794.4 49.6Z" +
  "M1028.6 209.3Q1013.1 209.3 999 205.9Q984.8 202.5 974 195.3Q963.1 188 956.8 177.3Q950.6 166.6 950.6 151.9Q950.6 150.2 950.7 148.6Q950.8 147 950.8 146.2L986.5 146.2Q986.5 146.7 986.3 148.2Q986.2 149.7 986.2 150.8Q986.2 159.8 991.4 166.2Q996.5 172.5 1006.3 175.9Q1016.1 179.3 1029.5 179.3Q1038.4 179.3 1045.4 178.3Q1052.3 177.2 1057.3 175.1Q1062.4 173.1 1065.6 170.2Q1068.9 167.4 1070.4 163.8Q1071.9 160.3 1071.9 156.2Q1071.9 148.3 1067 143.2Q1062.1 138 1053.8 134.5Q1045.5 130.9 1035 128.1Q1024.6 125.2 1013.5 122.2Q1002.5 119.2 992.1 115Q981.6 110.8 973.3 104.8Q965 98.8 960.1 89.7Q955.2 80.6 955.2 67.8Q955.2 54.8 960.8 45Q966.4 35.2 976.6 28.8Q986.8 22.4 1000.4 19.3Q1014 16.1 1030 16.1Q1045 16.1 1058.2 19.3Q1071.3 22.4 1081.4 29.1Q1091.5 35.7 1097.2 45.9Q1102.9 56.1 1102.9 70.3L1102.9 73.5L1067.8 73.5L1067.8 70.8Q1067.8 62.9 1063 57.5Q1058.3 52 1049.7 49.1Q1041.2 46.1 1029.7 46.1Q1017.5 46.1 1008.8 48.4Q1000.1 50.7 995.5 55.2Q990.8 59.7 990.8 66.2Q990.8 73 995.7 77.6Q1000.6 82.2 1008.9 85.5Q1017.2 88.8 1027.7 91.5Q1038.2 94.2 1049.2 97.3Q1060.2 100.5 1070.7 104.5Q1081.1 108.6 1089.4 114.7Q1097.7 120.9 1102.6 129.8Q1107.5 138.8 1107.5 151.3Q1107.5 172.3 1097.3 185.1Q1087.1 197.8 1069.3 203.6Q1051.5 209.3 1028.6 209.3Z";

const VB_X = 86;
const VB_Y = 8;
const VB_WIDTH = 1028;
const VB_HEIGHT = 176;
const MASK_RADIUS = Math.round(VB_WIDTH * 0.12); // ~12% of wordmark width
const HIDDEN_COORD = VB_X - MASK_RADIUS * 3;

const TRI_NODE_INDICES = [0, 1, 2] as const;

export default function FooterShowcase() {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Refs updated imperatively inside rAF (zero React re-renders on pointer move)
  const fillHoleGradRef = useRef<SVGRadialGradientElement>(null);
  const fillHoleCircleRef = useRef<SVGCircleElement>(null);
  const fillHoleStop0Ref = useRef<SVGStopElement>(null);
  const fillHoleStop1Ref = useRef<SVGStopElement>(null);
  const fillHoleStop2Ref = useRef<SVGStopElement>(null);

  const outlineHoleGradRef = useRef<SVGRadialGradientElement>(null);
  const outlineHoleCircleRef = useRef<SVGCircleElement>(null);
  const outlineHoleStop0Ref = useRef<SVGStopElement>(null);
  const outlineHoleStop1Ref = useRef<SVGStopElement>(null);
  const outlineHoleStop2Ref = useRef<SVGStopElement>(null);

  const overlayRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<Array<SVGLineElement | null>>([null, null, null]);
  const squareRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);
  const labelRefs = useRef<Array<HTMLSpanElement | null>>([null, null, null]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.2,
  });

  const revealY = useTransform(smoothProgress, [0, 0.72], ["70%", "0%"]);
  const revealOpacity = useTransform(smoothProgress, [0, 0.3, 0.72], [0.15, 0.8, 1]);

  useEffect(() => {
    const stageEl = stageRef.current;
    const svgEl = svgRef.current;
    const overlayEl = overlayRef.current;
    if (!stageEl || !svgEl || !overlayEl) return;

    const hoverMedia = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");

    let isEnabled = hoverMedia.matches && !motionMedia.matches;
    let rafId: number | null = null;
    let lastTime = 0;

    let hovered = false;
    let targetX = VB_X + VB_WIDTH * 0.5;
    let targetY = VB_Y + VB_HEIGHT * 0.5;
    let currentX = targetX;
    let currentY = targetY;

    let targetAlpha = 0;
    let currentAlpha = 0;

    let rectWidth = 1;
    let rectHeight = 1;

    let lastCellKey = "";

    const applyMask = (cx: number, cy: number, alpha: number) => {
      const r = MASK_RADIUS;
      const fillGrad = fillHoleGradRef.current;
      const fillCircle = fillHoleCircleRef.current;
      const outGrad = outlineHoleGradRef.current;
      const outCircle = outlineHoleCircleRef.current;

      if (fillGrad) {
        fillGrad.setAttribute("cx", cx.toFixed(1));
        fillGrad.setAttribute("cy", cy.toFixed(1));
        fillGrad.setAttribute("r", r.toFixed(1));
      }
      if (fillCircle) {
        fillCircle.setAttribute("cx", cx.toFixed(1));
        fillCircle.setAttribute("cy", cy.toFixed(1));
        fillCircle.setAttribute("r", r.toFixed(1));
      }
      if (outGrad) {
        outGrad.setAttribute("cx", cx.toFixed(1));
        outGrad.setAttribute("cy", cy.toFixed(1));
        outGrad.setAttribute("r", r.toFixed(1));
      }
      if (outCircle) {
        outCircle.setAttribute("cx", cx.toFixed(1));
        outCircle.setAttribute("cy", cy.toFixed(1));
        outCircle.setAttribute("r", r.toFixed(1));
      }

      const s0 = alpha.toFixed(3);
      const s1 = (alpha * 0.88).toFixed(3);
      const s2 = (alpha * 0.34).toFixed(3);

      fillHoleStop0Ref.current?.setAttribute("stop-opacity", s0);
      fillHoleStop1Ref.current?.setAttribute("stop-opacity", s1);
      fillHoleStop2Ref.current?.setAttribute("stop-opacity", s2);

      outlineHoleStop0Ref.current?.setAttribute("stop-opacity", s0);
      outlineHoleStop1Ref.current?.setAttribute("stop-opacity", s1);
      outlineHoleStop2Ref.current?.setAttribute("stop-opacity", s2);

      overlayEl.style.opacity = alpha.toFixed(3);
    };

    const snapTriangle = (px: number, py: number, force = false) => {
      const w = rectWidth;
      const h = rectHeight;
      if (w <= 10 || h <= 10) return;

      // Grid proportions matching ~58px square & ~150px triangle span (+30%) on 1920px desktop
      const squareSize = Math.max(34, Math.min(62, w * 0.031));
      const halfSq = squareSize / 2;
      const dx = squareSize * 2.574;
      const dy = squareSize * 2.236;

      const snapStepX = Math.max(36, w / 20);
      const snapStepY = Math.max(28, h / 4);

      const cellX = Math.floor(px / snapStepX);
      const cellY = Math.floor(py / snapStepY);
      const cellKey = `${cellX}:${cellY}:${Math.round(w)}`;

      if (!force && cellKey === lastCellKey) return;
      lastCellKey = cellKey;

      // Flip horizontally between pointing right and pointing left on grid transitions
      const pointingRight = Math.abs(cellX + cellY) % 2 === 0;

      // Anchor triangle center cleanly to the invisible grid
      let anchorX = (cellX + 0.5) * snapStepX;
      let anchorY = (cellY + 0.5) * snapStepY;

      // Keep all 3 squares within comfortable visual bounds over the wordmark
      const minX = dx * 0.5 + halfSq + 4;
      const maxX = Math.max(minX, w - dx * 0.5 - halfSq - 4);
      const minY = dy * 0.5 + halfSq - 6;
      const maxY = Math.max(minY, h - dy * 0.5 - halfSq + 6);

      anchorX = Math.min(maxX, Math.max(minX, anchorX));
      anchorY = Math.min(maxY, Math.max(minY, anchorY));

      // Compute triangle vertices (centers of the 3 squares)
      const pts: Array<[number, number]> = pointingRight
        ? [
            [anchorX - dx * 0.5, anchorY - dy * 0.5], // top-left
            [anchorX + dx * 0.5, anchorY], // middle-right (apex)
            [anchorX - dx * 0.5, anchorY + dy * 0.5], // bottom-left
          ]
        : [
            [anchorX - dx * 0.5, anchorY], // middle-left (apex)
            [anchorX + dx * 0.5, anchorY - dy * 0.5], // top-right
            [anchorX + dx * 0.5, anchorY + dy * 0.5], // bottom-right
          ];

      for (let i = 0; i < 3; i++) {
        const [cx, cy] = pts[i];
        const sq = squareRefs.current[i];
        const lbl = labelRefs.current[i];
        if (sq) {
          sq.style.width = `${squareSize.toFixed(1)}px`;
          sq.style.height = `${squareSize.toFixed(1)}px`;
          sq.style.transform = `translate3d(${(cx - halfSq).toFixed(1)}px, ${(cy - halfSq).toFixed(1)}px, 0)`;
        }
        if (lbl) {
          // Grid coordinates: X left->right (0..100), Y bottom->top (0..44)
          const gx = Math.max(0, Math.min(99, Math.round((cx / w) * 100)));
          const gy = Math.max(0, Math.min(99, Math.round(((h - cy) / h) * 44)));
          lbl.textContent = `${gx}, ${gy}`;
        }

        const line = lineRefs.current[i];
        if (line) {
          const [nx, ny] = pts[(i + 1) % 3];
          line.setAttribute("x1", cx.toFixed(1));
          line.setAttribute("y1", cy.toFixed(1));
          line.setAttribute("x2", nx.toFixed(1));
          line.setAttribute("y2", ny.toFixed(1));
        }
      }
    };

    const tick = (now: number) => {
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      // Slight easing for the soft circular reveal area
      const posFactor = 1 - Math.exp(-dt * 12);
      currentX += (targetX - currentX) * posFactor;
      currentY += (targetY - currentY) * posFactor;

      // ~0.5s smooth return / fade-in on enter and leave
      const alphaSpeed = targetAlpha > currentAlpha ? 7.5 : 5.2;
      const alphaFactor = 1 - Math.exp(-dt * alphaSpeed);
      currentAlpha += (targetAlpha - currentAlpha) * alphaFactor;
      if (Math.abs(targetAlpha - currentAlpha) < 0.004) {
        currentAlpha = targetAlpha;
      }

      applyMask(currentX, currentY, currentAlpha);

      const posSettled =
        Math.abs(targetX - currentX) < 0.4 && Math.abs(targetY - currentY) < 0.4;
      const alphaSettled = currentAlpha === targetAlpha;

      if (alphaSettled && posSettled) {
        rafId = null;
        lastTime = 0;
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (rafId === null) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const updateRect = () => {
      const r = svgEl.getBoundingClientRect();
      rectWidth = r.width;
      rectHeight = r.height;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isEnabled || e.pointerType === "touch") return;
      const r = svgEl.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      rectWidth = r.width;
      rectHeight = r.height;

      const localX = e.clientX - r.left;
      const localY = e.clientY - r.top;

      targetX = VB_X + (localX / r.width) * VB_WIDTH;
      targetY = VB_Y + (localY / r.height) * VB_HEIGHT;

      if (!hovered) {
        hovered = true;
        currentX = targetX;
        currentY = targetY;
        snapTriangle(localX, localY, true);
      } else {
        snapTriangle(localX, localY, false);
      }
      targetAlpha = 1;
      ensureLoop();
    };

    const handlePointerEnter = (e: PointerEvent) => {
      if (!isEnabled || e.pointerType === "touch") return;
      updateRect();
      handlePointerMove(e);
    };

    const handlePointerLeave = () => {
      hovered = false;
      targetAlpha = 0;
      ensureLoop();
    };

    const handleMediaChange = () => {
      isEnabled = hoverMedia.matches && !motionMedia.matches;
      if (!isEnabled) {
        hovered = false;
        targetAlpha = 0;
        currentAlpha = 0;
        applyMask(HIDDEN_COORD, HIDDEN_COORD, 0);
      }
    };

    const handleResize = () => {
      updateRect();
      lastCellKey = "";
    };

    applyMask(-300, -300, 0);
    updateRect();

    stageEl.addEventListener("pointerenter", handlePointerEnter);
    stageEl.addEventListener("pointermove", handlePointerMove);
    stageEl.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("resize", handleResize, { passive: true });
    hoverMedia.addEventListener("change", handleMediaChange);
    motionMedia.addEventListener("change", handleMediaChange);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      stageEl.removeEventListener("pointerenter", handlePointerEnter);
      stageEl.removeEventListener("pointermove", handlePointerMove);
      stageEl.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("resize", handleResize);
      hoverMedia.removeEventListener("change", handleMediaChange);
      motionMedia.removeEventListener("change", handleMediaChange);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full pt-3 sm:pt-4 md:pt-5 pb-0 overflow-hidden"
    >
      {/* Continuing 3-Column Dotted Blueprint Grid Lines */}
      <div className="pointer-events-none absolute inset-0 z-0 px-4 md:px-7" aria-hidden="true">
        <div className="grid grid-cols-1 md:grid-cols-3 h-full">
          <div className="md:border-r border-dotted border-white/[0.12]" />
          <div className="hidden md:block md:border-r border-dotted border-white/[0.12]" />
          <div className="hidden md:block" />
        </div>
      </div>

      {/* Monumental Edge-to-Edge SHAIDS Wordmark (Reveals Smoothly Up From Below on Scroll) */}
      <div className="relative z-10 w-full px-3 sm:px-5 md:px-7 overflow-hidden">
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : {
                  y: revealY,
                  opacity: revealOpacity,
                  willChange: "transform, opacity",
                }
          }
        >
          <div ref={stageRef} className="relative w-full">
            <svg
              ref={svgRef}
              viewBox={`${VB_X} ${VB_Y} ${VB_WIDTH} ${VB_HEIGHT}`}
              className="w-full h-auto block select-none overflow-hidden"
              role="img"
              aria-label="SHAIDS"
            >
              <defs>
                {/* Existing vertical glass gradient fill */}
                <linearGradient id="shaids-glass-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f8fbff" stopOpacity="0.94" />
                  <stop offset="32%" stopColor="#dbeafe" stopOpacity="0.72" />
                  <stop offset="64%" stopColor="#9ec5ff" stopOpacity="0.32" />
                  <stop offset="88%" stopColor="#4c84d6" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#071a3d" stopOpacity="0" />
                </linearGradient>

                {/* Subtle vertical fade for the revealed dotted outline */}
                <linearGradient id="shaids-outline-fade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f8fbff" stopOpacity="0.9" />
                  <stop offset="55%" stopColor="#dbeafe" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#7bb8ff" stopOpacity="0.12" />
                </linearGradient>

                {/* Soft radial cutout for the solid fill layer */}
                <radialGradient
                  ref={fillHoleGradRef}
                  id="shaids-fill-hole-grad"
                  gradientUnits="userSpaceOnUse"
                  cx={HIDDEN_COORD}
                  cy={HIDDEN_COORD}
                  r={MASK_RADIUS}
                >
                  <stop ref={fillHoleStop0Ref} offset="0%" stopColor="#000000" stopOpacity="0" />
                  <stop ref={fillHoleStop1Ref} offset="38%" stopColor="#000000" stopOpacity="0" />
                  <stop ref={fillHoleStop2Ref} offset="72%" stopColor="#000000" stopOpacity="0" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                </radialGradient>

                {/* Matching radial reveal for the dotted outline layer */}
                <radialGradient
                  ref={outlineHoleGradRef}
                  id="shaids-outline-hole-grad"
                  gradientUnits="userSpaceOnUse"
                  cx={HIDDEN_COORD}
                  cy={HIDDEN_COORD}
                  r={MASK_RADIUS}
                >
                  <stop ref={outlineHoleStop0Ref} offset="0%" stopColor="#ffffff" stopOpacity="0" />
                  <stop ref={outlineHoleStop1Ref} offset="38%" stopColor="#ffffff" stopOpacity="0" />
                  <stop ref={outlineHoleStop2Ref} offset="72%" stopColor="#ffffff" stopOpacity="0" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </radialGradient>

                <mask
                  id="shaids-fill-mask"
                  maskUnits="userSpaceOnUse"
                  x={VB_X}
                  y={VB_Y}
                  width={VB_WIDTH}
                  height={VB_HEIGHT}
                >
                  <rect x={VB_X} y={VB_Y} width={VB_WIDTH} height={VB_HEIGHT} fill="#ffffff" />
                  <circle
                    ref={fillHoleCircleRef}
                    cx={HIDDEN_COORD}
                    cy={HIDDEN_COORD}
                    r={MASK_RADIUS}
                    fill="url(#shaids-fill-hole-grad)"
                  />
                </mask>

                <mask
                  id="shaids-outline-mask"
                  maskUnits="userSpaceOnUse"
                  x={VB_X}
                  y={VB_Y}
                  width={VB_WIDTH}
                  height={VB_HEIGHT}
                >
                  <rect x={VB_X} y={VB_Y} width={VB_WIDTH} height={VB_HEIGHT} fill="#000000" />
                  <circle
                    ref={outlineHoleCircleRef}
                    cx={HIDDEN_COORD}
                    cy={HIDDEN_COORD}
                    r={MASK_RADIUS}
                    fill="url(#shaids-outline-hole-grad)"
                  />
                </mask>
              </defs>

              {/* Layer 1: Dotted outline (revealed near cursor via inverse radial mask) */}
              <path
                d={SHAIDS_PATH}
                fill="none"
                stroke="url(#shaids-outline-fade)"
                strokeWidth="1.65"
                strokeLinecap="round"
                strokeDasharray="0 6"
                vectorEffect="non-scaling-stroke"
                mask="url(#shaids-outline-mask)"
              />

              {/* Layer 2: Solid gradient fill (fades out softly near cursor) */}
              <path
                d={SHAIDS_PATH}
                fillRule="evenodd"
                fill="url(#shaids-glass-fill)"
                mask="url(#shaids-fill-mask)"
              />
            </svg>

            {/* Layer 3: Grid-snapped triangle squares & dotted connector lines (desktop fine pointer only) */}
            <div
              ref={overlayRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 select-none overflow-visible"
            >
              <svg className="absolute inset-0 w-full h-full overflow-visible">
                {TRI_NODE_INDICES.map((i) => (
                  <line
                    key={`line-${i}`}
                    ref={(el) => {
                      lineRefs.current[i] = el;
                    }}
                    stroke="rgba(255, 255, 255, 0.34)"
                    strokeWidth="1"
                    strokeDasharray="2 3.5"
                  />
                ))}
              </svg>

              {TRI_NODE_INDICES.map((i) => (
                <div
                  key={`sq-${i}`}
                  ref={(el) => {
                    squareRefs.current[i] = el;
                  }}
                  className="absolute top-0 left-0 border border-white/[0.38] bg-white/[0.015] will-change-transform"
                  style={{ width: "44px", height: "44px" }}
                >
                  <span
                    ref={(el) => {
                      labelRefs.current[i] = el;
                    }}
                    className="absolute bottom-[3px] left-[4px] font-mono text-[8px] sm:text-[9px] leading-none tracking-[0.04em] text-white/70 tabular-nums"
                  >
                    0, 0
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Subtle Bottom Edge Frosted Veil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-9 sm:h-11 md:h-12"
        style={{
          backdropFilter: "blur(5px)",
          WebkitBackdropFilter: "blur(5px)",
          background:
            "linear-gradient(to top, rgba(2, 10, 26, 0.16) 0%, rgba(2, 10, 26, 0) 100%)",
          maskImage:
            "linear-gradient(to top, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.35) 50%, rgba(0, 0, 0, 0) 100%)",
          WebkitMaskImage:
            "linear-gradient(to top, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.35) 50%, rgba(0, 0, 0, 0) 100%)",
        }}
      />
    </div>
  );
}
