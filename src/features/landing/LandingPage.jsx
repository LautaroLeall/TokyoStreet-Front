import { useEffect } from "react";
import { ScrollKineticRibbon } from "@/components/ui/ScrollStage3D";
import { usePageMeta } from "@/hooks/usePageMeta";
import { scrollToSectionSmooth } from "@/lib/scrollToHero";
import { AttractionsSection } from "./AttractionsSection";
import { ContestsSection } from "./ContestsSection";
import { FaqFooterSection } from "./FaqFooterSection";
import { GallerySection } from "./GallerySection";
import { HeroSection } from "./HeroSection";
import { LineupSection } from "./LineupSection";
import { PassportTeaserSection } from "./PassportTeaserSection";
import { ScheduleLocationSection } from "./ScheduleLocationSection";
import { StandsSection } from "./StandsSection";
import { TicketsSection } from "./TicketsSection";

export default function LandingPage() {
  usePageMeta({ path: "/" });

  // Si entran directamente con un hash en la URL (ej. /#concursos), desplaza y marca activo en el Navbar al montar
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash) {
      const initialHash = window.location.hash;
      const timer = window.setTimeout(() => {
        scrollToSectionSmooth(initialHash);
      }, 80);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, []);

  return (
    <main id="contenido-principal" className="flex-1">
      <HeroSection />
      <AttractionsSection />

      <ScrollKineticRibbon
        text="TOKYO STREET · ANTICIPADAS CREDIMAS $6.500 · EN PUERTA $8.000 · CRONOGRAMA OFICIAL 13 A 21 HS"
        direction="left"
        stroke="pink"
      />

      <TicketsSection />
      <LineupSection />

      <ScrollKineticRibbon
        text="ARK · KIDD.MOI · QUANTUM · JONY COSPLAY · ROBIN · MICKY-SAN · POLA · MARTÍN CANCINO"
        direction="right"
        stroke="cyan"
      />

      <ContestsSection />

      <ScrollKineticRibbon
        text="CONVOCATORIA +70 STANDS · PASAPORTE QR 15 SELLOS · 東京祭"
        direction="left"
        stroke="pink"
      />

      <StandsSection />
      <PassportTeaserSection />
      <ScheduleLocationSection />
      <GallerySection />
      <FaqFooterSection />
    </main>
  );
}
