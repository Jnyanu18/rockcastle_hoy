import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import RecentExperiences from "@/components/sections/RecentExperiences";
import { WhoWeAre } from "@/components/figma/FigmaSections";
import Clients from "@/components/Clients";
import Stats from "@/components/Stats";
import ScrollingServices from "@/components/sections/ScrollingServices";
import Awards from "@/components/Awards";
import Leadership from "@/components/sections/Leadership";
import Footer from "@/components/Footer.jsx";
import WhatsAppButton from "@/components/WhatsAppButton";
import Cinematics from "@/components/cinematics/Cinematics";
import { SiteDataProvider } from "@/components/SiteDataProvider";
import DotPattern from "@/components/ui/DotPattern";
import { getSiteData } from "@/lib/site-store";
import { publicData } from "@/lib/site-data";

export const dynamic = "force-dynamic";
export default async function Home() {
  const data = publicData(await getSiteData());
  return (
    <SiteDataProvider data={data}>
      <Navigation />
      <main>
        {/* Sticky Hero with Curtain-rising Statement (Who are we + Featured) Scroll Effect */}
        <div className="relative z-20">
          <Hero />
          <div className="relative z-10 bg-[#fff1e7]" style={{ backgroundColor: "#fff1e7" }}>
            <DotPattern variant="peach" />
            <WhoWeAre about={data.about} embedded />
            <RecentExperiences embedded />
          </div>
        </div>
        <Clients clients={{ label: "Our clients", logos: data.logos }} />
        <Stats />
        <ScrollingServices id="services" />
        <Awards awards={data.awards} />

        <Leadership members={data.team} />
      </main>
      <Footer />
      <WhatsAppButton number={data.whatsappNumber} />
      <Cinematics />
    </SiteDataProvider>
  );
}
