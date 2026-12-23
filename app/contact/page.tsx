import type { Metadata } from "next";
import Navigation from "@/components/Navigation";
import BriefForm from "@/components/sections/BriefForm";
import Footer from "@/components/Footer.jsx";
import WhatsAppButton from "@/components/WhatsAppButton";
import { SiteDataProvider } from "@/components/SiteDataProvider";
import { getSiteData } from "@/lib/site-store";
import { publicData } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Contact Us — Rock Castle",
  description:
    "Share your project brief with Rock Castle. Tell us about your brand, contact details, and requirement brief.",
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const data = publicData(await getSiteData());
  return (
    <SiteDataProvider data={data}>
      <Navigation />
      <main className="min-h-screen contact-page main--contact !shadow-none" style={{ boxShadow: "none" }}>
        <BriefForm />
      </main>
      <Footer />
      <WhatsAppButton number={data.whatsappNumber} />
    </SiteDataProvider>
  );
}
