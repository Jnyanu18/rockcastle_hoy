import type { SiteData } from "@/lib/site-data";
import Section from "./Section";
import StageLineAnimation from "./StageLineAnimation";
import DotPattern from "@/components/ui/DotPattern";
import "./figma.css";

export function WhoWeAre({ about, embedded = false }: { about: SiteData["about"]; embedded?: boolean }) {
  return (
    <Section id="about" className={embedded ? "rcf-who rcf-who--embedded" : "rcf-who"}>
      {!embedded && <DotPattern variant="peach" />}
      <span className="rcf-eyebrow">{about.label}<i /></span>
      <span className="rcf-index">[ 01 ]</span>
      <div className="rcf-who__body">
        <h2>{about.title[0]}<br />{about.title[1]}</h2>
        <p className="rcf-who__lead">{about.intro}</p>
        <p className="rcf-who__sub">{about.sub[0]}<br />{about.sub[1]}</p>
      </div>
      <StageLineAnimation />
    </Section>
  );
}
