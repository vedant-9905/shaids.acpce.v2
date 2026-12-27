/**
 * Exact `/staff` atmospheric gradient:
 * pure obsidian `#000000` behind the header transitioning smoothly into deep navy `#020816 → #04132c → #071e46`
 * with the same lower-viewport royal cobalt lift and a pixel-locked `#0a234e` footer seam on EVERY page height.
 */
export default function PageAtmosphericBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      style={{
        backgroundImage: [
          // Lock bottom edge pixel-for-pixel to Footer.tsx (#0a234e)
          "linear-gradient(180deg, rgba(10, 35, 78, 0) 0%, rgba(10, 35, 78, 0) 78%, #0a234e 100%)",
          // Lower-center cobalt glow rising into the footer seam
          "radial-gradient(ellipse 90% 420px at 50% 94%, rgba(18, 70, 152, 0.42) 0%, rgba(8, 32, 78, 0.18) 54%, transparent 84%)",
          // Upper-mid cobalt lift matching /staff's initial viewport glow even on taller pages
          "radial-gradient(ellipse 90% 380px at 50% 620px, rgba(18, 70, 152, 0.34) 0%, rgba(8, 32, 78, 0.14) 55%, transparent 85%)",
          // Pure black behind header fading consistently into royal navy and #0a234e
          "linear-gradient(180deg, #000000 0px, #000000 180px, #020816 360px, #04132c 560px, #071e46 82%, #0a234e 100%)",
        ].join(", "),
      }}
    />
  );
}
