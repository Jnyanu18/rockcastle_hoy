import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { CSSProperties } from "react";
import type { CaseStudy, Photo } from "@/data/portfolio";
import { getSiteData } from "@/lib/site-store";
import { publicData } from "@/lib/site-data";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer.jsx";
import WhatsAppButton from "@/components/WhatsAppButton";
import { SiteDataProvider } from "@/components/SiteDataProvider";
import PortfolioImage from "@/components/PortfolioImage";
import DotPattern from "@/components/ui/DotPattern";
import "@/components/CaseStudyPage.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

async function studyFor({ params }: Props) {
  const { slug } = await params;
  const data = publicData(await getSiteData());
  const study = data.caseStudies.find(item => item.slug === slug);
  if (study) return { study, data };
  const alias = data.caseStudies.find(item => item.aliases?.includes(slug));
  if (alias) permanentRedirect(`/case-studies/${alias.slug}`);
  return notFound();
}

export async function generateMetadata(props: Props) {
  const { study } = await studyFor(props);
  return {
    title: `${study.title} — Rock Castle`,
    description: study.introduction || study.brief || study.execution || `${study.brand} case study by Rock Castle.`,
  };
}

function PhotoStrip({ photos }: { photos?: Photo[] }) {
  if (!photos?.length) return null;
  return (
    <div className="study-strip-grid">
      {photos.map((photo, index) => (
        <figure key={`${photo.src}-${index}`}>
          <PortfolioImage image={photo} sizes="(max-width: 560px) 92vw, (max-width: 900px) 46vw, 30vw" />
        </figure>
      ))}
    </div>
  );
}

function StudyFilm({ study }: { study: CaseStudy }) {
  if (!study.video) return null;
  const portrait = study.heroImage.height > study.heroImage.width;
  return (
    <div className="study-film-block" aria-label="Project film">
      <div>
        <span className="study-eyebrow">Project film<i /></span>
        <h2>See the work in motion.</h2>
      </div>
      <video
        controls
        playsInline
        preload="metadata"
        poster={study.heroImage.src}
        src={study.video}
        aria-label={`${study.title} project film`}
        className={portrait ? "study-film-video study-film-video--portrait" : "study-film-video"}
      />
    </div>
  );
}

export default async function CaseStudyPage(props: Props) {
  const { study, data } = await studyFor(props);
  const portraitHero = study.heroImage.height > study.heroImage.width;

  const briefHeading = study.briefHeading?.trim() || study.assignment?.trim() || "";
  const hasBrief = Boolean(briefHeading || study.introduction?.trim() || study.brief?.trim());
  const hasConcept = Boolean(study.conceptHeading?.trim() || study.strategy?.trim());
  const highlights = study.galleryImages ?? [];

  const subBands = [
    { label: study.craftingLabel?.trim() || "Crafting", text: study.crafting?.trim(), photos: study.craftingImages },
    { label: "Production", text: study.production?.trim(), photos: study.productionImages },
    { label: "On-ground", text: study.onGround?.trim(), photos: study.onGroundImages },
    { label: "The challenge", text: study.challenges?.trim(), photos: study.challengeImages },
  ].filter(band => Boolean(band.text || band.photos?.length));

  const hasBehindIntro = Boolean(study.behindHeading?.trim() || study.execution?.trim());
  const hasBehind = Boolean(hasBehindIntro || subBands.length || study.video);

  const outcomePillars = [
    { title: "Reach / scale", body: study.outcomeReach?.trim() },
    { title: "Engagement / adoption", body: study.outcomeEngagement?.trim() },
    { title: "Client / business outcome", body: study.outcomeBusiness?.trim() },
  ].filter(pillar => Boolean(pillar.body));
  const outcomeMetrics = study.outcomeMetrics?.filter(m => m.value.trim() || m.label.trim()) ?? [];

  const hasOutcome = Boolean(study.outcomeHeading?.trim() || study.results?.trim() || outcomePillars.length || outcomeMetrics.length);
  const moreStudies = data.caseStudies.filter(item => item.slug !== study.slug).slice(0, 4);

  return (
    <SiteDataProvider data={data}>
      <Navigation />
      <main className="study-page">
        {/* Band 1: Full-Bleed Dark Hero Banner */}
        <section className="study-hero-banner" aria-label={study.title}>
          <div
            className={portraitHero ? "study-hero-banner__media study-hero-banner__media--portrait" : "study-hero-banner__media"}
            style={portraitHero ? ({ "--study-hero-image": `url(${study.heroImage.src})` } as CSSProperties) : undefined}
          >
            <PortfolioImage
              image={study.heroImage}
              sizes="100vw"
              eager
              style={study.heroFocal ? { objectPosition: study.heroFocal } : undefined}
            />
          </div>
          <div className="study-hero-banner__scrim" aria-hidden="true" />
          <DotPattern variant="hero" />
          <div className="study-wrap study-hero-banner__inner">
            <h1>
              {study.heroHeading?.trim() || study.title}
              {!study.heroHeading?.trim() && study.heroTagline?.trim() && <em>{study.heroTagline}</em>}
            </h1>
            <div className="study-hero-banner__meta">
              <span>{study.heroHeading?.trim() ? study.brand : `${study.title} · ${study.brand}`}</span>
            </div>
          </div>
        </section>

        {/* Band 2: The Brief (Light Peach / Cream) */}
        {hasBrief && (
          <section className="study-band study-band--peach" aria-label="The brief">
            <DotPattern variant="peach" />
            <div className="study-wrap study-two-col">
              <div className="study-two-col__eyebrow">
                <span className="study-eyebrow">The brief<i /></span>
              </div>
              <div>
                {briefHeading && <h2 className="study-cap-heading">{briefHeading}</h2>}
                {study.introduction?.trim() && <p className="study-lead-sub">{study.introduction}</p>}
                {study.brief?.trim() && <p className="study-body-copy">{study.brief}</p>}
              </div>
            </div>
          </section>
        )}

        {/* Band 3: Creative Concept (Cement Grey) */}
        {hasConcept && (
          <section className="study-band study-band--grey" aria-label="Creative concept">
            <div className="study-wrap">
              <span className="study-eyebrow">Creative concept<i /></span>
              <div className="study-offset-block">
                {study.conceptHeading?.trim() && <h2 className="study-editorial-heading">{study.conceptHeading}</h2>}
                {study.strategy?.trim() && <p className="study-body-copy study-body-copy--concept">{study.strategy}</p>}
              </div>
            </div>
          </section>
        )}

        {/* Band 4: The Project Highlights (Light Peach / Cream) */}
        {highlights.length > 0 && (
          <section className="study-band study-band--peach" aria-label="The project highlights">
            <DotPattern variant="peach" />
            <div className="study-wrap">
              <div className="study-highlights-head">
                <span className="study-eyebrow">The project highlights<i /></span>
              </div>
              <div className="study-highlights-grid">
                {highlights.map((image, index) => {
                  const meta = study.highlightCaptions?.[index];
                  return (
                    <figure className="study-highlight-card" key={`${image.src}-${index}`}>
                      <div className="study-highlight-card__media">
                        <PortfolioImage
                          image={image}
                          sizes="(max-width: 560px) 92vw, (max-width: 900px) 46vw, 30vw"
                        />
                      </div>
                      {meta ? (
                        <>
                          <figcaption className="study-highlight-card__caption">{meta.title}</figcaption>
                          <div className="study-highlight-card__rule" aria-hidden="true" />
                          <p className="study-highlight-card__tags">{meta.subtitle}</p>
                        </>
                      ) : (
                        <>
                          {image.alt && <figcaption className="study-highlight-card__caption">{image.alt}</figcaption>}
                          <p className="study-highlight-card__tags">{study.brand} · {study.title}</p>
                        </>
                      )}
                    </figure>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Band 5: Behind the Experience + Crafting / Production / On-Ground / Challenge + Film (White) */}
        {hasBehind && (
          <section className="study-band study-band--white" aria-label="Behind the experience">
            <div className="study-wrap">
              {hasBehindIntro && (
                <div className="study-two-col study-subband">
                  <div className="study-two-col__eyebrow">
                    <span className="study-eyebrow">Behind the experience<i /></span>
                  </div>
                  <div>
                    {study.behindHeading?.trim() && <h2 className="study-cap-heading">{study.behindHeading}</h2>}
                    {study.execution?.trim() && <p className="study-body-copy">{study.execution}</p>}
                  </div>
                </div>
              )}

              {subBands.map(band => (
                <div className="study-subband" key={band.label}>
                  <span className="study-eyebrow">{band.label}<i /></span>
                  {band.text && <p className="study-subband__desc">{band.text}</p>}
                  <PhotoStrip photos={band.photos} />
                </div>
              ))}

              <StudyFilm study={study} />
            </div>
          </section>
        )}

        {/* Band 6: The Outcome + More Case Studies (Light Peach / Cream) */}
        {(hasOutcome || moreStudies.length > 0) && (
          <section className="study-band study-band--peach" aria-label="The outcome and more case studies">
            <DotPattern variant="peach" />
            <div className="study-wrap">
              {hasOutcome && (
                <div className="study-two-col">
                  <div className="study-two-col__eyebrow">
                    <span className="study-eyebrow">{study.outcomeLabel?.trim() || "The outcome"}<i /></span>
                  </div>
                  <div>
                    {(() => {
                      const lines = (
                        study.outcomeHeading?.trim() ||
                        "The experience is the story.\nThe evidence completes it."
                      ).split("\n");
                      return (
                        <h2 className="study-outcome-heading">
                          {lines[0]}
                          {lines[1] && <em>{lines.slice(1).join("\n")}</em>}
                        </h2>
                      );
                    })()}
                    {study.results?.trim() && (
                      <p className={`study-body-copy${outcomeMetrics.length > 0 ? " study-body-copy--impact" : ""}`}>
                        {study.results}
                      </p>
                    )}
                    {outcomeMetrics.length > 0 ? (
                      <div className="study-outcome-grid study-outcome-grid--metrics">
                        {outcomeMetrics.map(metric => (
                          <div className="study-outcome-metric" key={metric.label}>
                            <strong className="study-outcome-metric__value">{metric.value}</strong>
                            <p className="study-outcome-metric__label">{metric.label}</p>
                          </div>
                        ))}
                      </div>
                    ) : outcomePillars.length > 0 && (
                      <div className="study-outcome-grid">
                        {outcomePillars.map(pillar => (
                          <div className="study-outcome-item" key={pillar.title}>
                            <h3>{pillar.title}</h3>
                            <p>{pillar.body}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {moreStudies.length > 0 && (
                <div className={hasOutcome ? "study-more" : "study-more study-more--standalone"}>
                  <div className="study-more-head">
                    <span className="study-eyebrow">More case studies<i /></span>
                  </div>
                  <div className="study-more-grid">
                    {moreStudies.map((other) => (
                      <Link
                        key={other.slug}
                        href={`/case-studies/${other.slug}`}
                        className="study-more-card"
                        data-cursor="view"
                      >
                        <div className="study-more-card__media">
                          <PortfolioImage
                            image={other.cardImage || other.heroImage}
                            sizes="(max-width: 560px) 92vw, (max-width: 900px) 46vw, 24vw"
                            eager
                          />
                        </div>
                        <span className="study-more-card__title">{other.title}</span>
                        <span className="study-more-card__brand">{other.brand}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </main>
      <Footer />
      <WhatsAppButton number={data.whatsappNumber} />
    </SiteDataProvider>
  );
}
