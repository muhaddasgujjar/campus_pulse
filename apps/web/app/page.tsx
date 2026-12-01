import { Faq } from "@/components/site/home/Faq";
import { Hero } from "@/components/site/home/Hero";
import { QuestionDeck } from "@/components/site/home/QuestionDeck";
import { Ribbon } from "@/components/site/home/Ribbon";
import { ClosingCta, HowItWorks, Roles, ServicesBento } from "@/components/site/home/Sections";
import { Stats } from "@/components/site/home/Stats";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

/** Home (public site, approved 2026-12-01). */
export default function HomePage() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-(--radius-sm) focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="overflow-x-clip">
        <Hero />
        <Stats />
        <QuestionDeck />
        <HowItWorks />
        <ServicesBento />
        <Roles />
        <Ribbon />
        <Faq />
        <ClosingCta />
      </main>
      <SiteFooter />
    </>
  );
}
