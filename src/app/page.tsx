import CollapsingHeroSection from "@/components/CollapsingHeroSection";
import FeatureNarrativeSection from "@/components/FeatureNarrativeSection";

export default function Home() {
  return (
    <div className="w-full flex flex-col bg-[#eaf1f7] text-[#0a0a0a]">
      {/* 1. Hero Section: Collapses and Disassembles on Scroll (Native stacked layout on mobile/tablet) */}
      <CollapsingHeroSection />

      {/* 2. Explore SHAIDS Orbit Wheel: Procedural Gradient Loop with live v1 Feature Showcase cards */}
      <FeatureNarrativeSection />
    </div>
  );
}
