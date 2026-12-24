import "@/components/Awards.css";
import type { SiteData } from "@/lib/site-data";

export default function Awards({ awards: AWARDS_LIST }: { awards: SiteData["awards"] }) {
  if (!AWARDS_LIST.length) return null;
  /* Four copies so the two halves are identical and wide enough for seamless -50% loop */
  const track = [...AWARDS_LIST, ...AWARDS_LIST, ...AWARDS_LIST, ...AWARDS_LIST];

  return (
    <section className="awards" id="awards" aria-labelledby="aw-heading">
      <h2 className="aw-heading" id="aw-heading">
        AWARDS<i aria-hidden="true" />
      </h2>

      {/* Screen-reader accessible list */}
      <ul className="sr-only">
        {AWARDS_LIST.map((item, i) => (
          <li key={item.id}>
            {[item.year, item.title].filter(Boolean).join(" — ") || `Award ${i + 1}`}
          </li>
        ))}
      </ul>

      <div className="aw-rows" aria-hidden="true">
        <div className="aw-row">
          {track.map((item, i) => (
            <div className="aw-cell" key={`${item.id}-${i}`}>
              {/* Image file is served from public/awards/<id>.png */}
              <img className="aw-image" src={`/awards/${item.id}.png`} alt="" loading="lazy" decoding="async" draggable={false} />
              {item.year && <p className="aw-year">{item.year}</p>}
              {item.title && <p className="aw-title">{item.title}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
