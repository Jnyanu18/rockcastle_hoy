import Link from "next/link";
import type { ReactNode } from "react";
import type { Photo } from "@/data/portfolio";
import Navigation from "./Navigation";
import Footer from "./Footer";
import WhatsAppButton from "./WhatsAppButton";
import PortfolioImage from "./PortfolioImage";
import "./PortfolioDetail.css";
import { SiteDataProvider } from "./SiteDataProvider";
import type { SiteData } from "@/lib/site-data";

export function Gallery({ images = [] }: { images?: Photo[] }) {
  if (!images.length) return null;
  return (
    <div className="portfolio-gallery">
      {images.map((image, i) => (
        <figure key={image.src}>
          <PortfolioImage image={image} eager={i === 0} sizes="(max-width: 600px) 92vw, (max-width: 960px) 45vw, 32vw" />
        </figure>
      ))}
    </div>
  );
}

export default function PortfolioDetail({ children, study = false, data }: { children: ReactNode; study?: boolean; data: SiteData }) {
  const back = <Link className="portfolio-return" href={study ? "/#services" : "/#recent-experiences"}>
    <span aria-hidden>←</span> {study ? "Case Studies" : "Featured"}
  </Link>;
  return (
    <SiteDataProvider data={data}>
      <Navigation />
      <main className="portfolio">
        <article>
          {back}
          {children}
          {!study && back}
        </article>
      </main>
      <Footer />
      <WhatsAppButton number={data.whatsappNumber} />
    </SiteDataProvider>
  );
}
