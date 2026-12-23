"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { SiteData, CategoryEntry, StudyEntry, AwardEntry, LogoEntry, TeamEntry, FisheyeItem } from "@/lib/site-data";
import type { EnquiryRecord, EnquiryStatus } from "@/lib/enquiry-store";
import type { Photo } from "@/data/portfolio";

type Tab = "Overview" | "Enquiries" | "Fisheye grid" | "Featured" | "Case studies" | "Awards" | "Clients" | "Team" | "Hero & video" | "Section copy" | "Contact & social";
type Collection = "categories" | "caseStudies" | "awards" | "logos" | "team";
type Entry = CategoryEntry | StudyEntry | AwardEntry | LogoEntry | TeamEntry;
const tabs: Tab[] = ["Overview", "Enquiries", "Fisheye grid", "Featured", "Case studies", "Awards", "Clients", "Team", "Hero & video", "Section copy", "Contact & social"];
const groups: Record<string, Collection> = { Featured: "categories", "Case studies": "caseStudies", Awards: "awards", Clients: "logos", Team: "team" };
const blankPhoto = (): Photo => ({ src: "", alt: "", width: 1, height: 1 });

function Field({ label, value, onChange, multiline = false, hint, type = "text" }: { label: string; value: string; onChange: (value: string) => void; multiline?: boolean; hint?: string; type?: string }) {
  return <label className="admin-field"><span>{label}</span>{multiline ? <textarea value={value} onChange={e => onChange(e.target.value)} rows={4} /> : <input type={type} value={value} onChange={e => onChange(e.target.value)} />}{hint && <small>{hint}</small>}</label>;
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <label className="admin-toggle"><input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} /><span>{label}</span></label>;
}

function MediaInput({ label, src, alt, onChange, kind = "image" }: { label: string; src: string; alt?: string; onChange: (result: { src: string; alt?: string; width: number; height: number }) => void; kind?: "image" | "video" }) {
  const [description, setDescription] = useState(alt || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function upload(file?: File) {
    if (!file) return;
    if (kind === "image" && !description.trim()) { setError("Enter alt text before uploading."); return; }
    setBusy(true); setError("");
    const form = new FormData(); form.set("file", file); form.set("alt", description);
    try {
      const response = await fetch("/api/admin/upload", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Upload failed.");
      onChange(result);
    } catch (cause) { setError((cause as Error).message); } finally { setBusy(false); }
  }
  return <div className="admin-media">
    <strong>{label}</strong>
    {src && <div className="admin-media-preview">{kind === "video" ? <video src={src} controls playsInline /> : <img src={src} alt={alt || description || label} />}</div>}
    {kind === "image" && <Field label="Alt text" value={alt ?? description} onChange={value => { setDescription(value); if (src) onChange({ src, alt: value, width: 0, height: 0 }); }} hint="Describe the image for screen readers." />}
    <label className="admin-upload">{busy ? "Uploadingâ€¦" : `Upload ${kind}`}<input type="file" accept={kind === "image" ? "image/jpeg,image/png,image/webp" : "video/mp4,video/webm"} disabled={busy} onChange={e => upload(e.target.files?.[0])} /></label>
    {src && <small className="admin-file-name">{src.split("/").pop()}</small>}
    {error && <p className="admin-error" role="alert">{error}</p>}
  </div>;
}

function PhotoInput({ label, photo, onChange }: { label: string; photo: Photo; onChange: (photo: Photo) => void }) {
  return <MediaInput key={photo.src} label={label} src={photo.src} alt={photo.alt} onChange={result => onChange({ src: result.src, alt: result.alt ?? photo.alt, width: result.width || photo.width, height: result.height || photo.height })} />;
}

function GalleryEditor({ photos, onChange, title = "Gallery images" }: { photos: Photo[]; onChange: (photos: Photo[]) => void; title?: string }) {
  const [draft, setDraft] = useState(blankPhoto());
  function move(index: number, direction: number) { const copy = [...photos]; const target = index + direction; if (target < 0 || target >= copy.length) return; [copy[index], copy[target]] = [copy[target], copy[index]]; onChange(copy); }
  return <section className="admin-gallery"><h3>{title}</h3>
    {photos.map((photo, index) => <div className="admin-gallery-row" key={`${photo.src}-${index}`}>
      <PhotoInput label={`Image ${index + 1}`} photo={photo} onChange={updated => onChange(photos.map((item, i) => i === index ? updated : item))} />
      <div className="admin-inline-actions"><button type="button" disabled={!index} onClick={() => move(index, -1)}>â†‘ Move up</button><button type="button" disabled={index === photos.length - 1} onClick={() => move(index, 1)}>â†“ Move down</button><button type="button" className="danger" onClick={() => { if (confirm("Remove this gallery image?")) onChange(photos.filter((_, i) => i !== index)); }}>Remove</button></div>
    </div>)}
    <div className="admin-gallery-new"><PhotoInput label="Add image" photo={draft} onChange={photo => { onChange([...photos, photo]); setDraft(blankPhoto()); }} /></div>
  </section>;
}

const studyTextFields = [
  { key: "briefHeading", label: "The brief heading (uppercase)", multiline: false },
  { key: "introduction", label: "The brief lead", multiline: true },
  { key: "brief", label: "The brief copy", multiline: true },
  { key: "assignment", label: "Assignment / role", multiline: true },
  { key: "conceptHeading", label: "Creative concept heading", multiline: true },
  { key: "strategy", label: "Creative concept copy", multiline: true },
  { key: "behindHeading", label: "Behind the experience heading", multiline: false },
  { key: "execution", label: "Behind the experience copy", multiline: true },
  { key: "crafting", label: "Crafting description", multiline: true },
  { key: "production", label: "Production description", multiline: true },
  { key: "onGround", label: "On-ground description", multiline: true },
  { key: "challenges", label: "The challenge description", multiline: true },
  { key: "outcomeHeading", label: "The outcome heading", multiline: true },
  { key: "results", label: "The outcome summary", multiline: true },
  { key: "outcomeReach", label: "Outcome — Reach / scale", multiline: true },
  { key: "outcomeEngagement", label: "Outcome — Engagement / adoption", multiline: true },
  { key: "outcomeBusiness", label: "Outcome — Client / business outcome", multiline: true },
] as const;

const studyPhotoGroups = [
  { key: "galleryImages", title: "The project highlights (3-column grid)" },
  { key: "craftingImages", title: "Crafting photos (3-column strip)" },
  { key: "productionImages", title: "Production photos (3-column strip)" },
  { key: "onGroundImages", title: "On-ground photos (3-column strip)" },
  { key: "challengeImages", title: "The challenge photos (3-column strip)" },
] as const;

function entryTitle(item: Entry) { return "title" in item ? item.title : item.name; }
function newEntry(group: Collection, order: number): Entry {
  const id = crypto.randomUUID(); const common = { id, order, status: "draft" as const };
  if (group === "categories") return { ...common, slug: "", title: "", shortDescription: "", services: "", coverImage: blankPhoto(), galleryImages: [], displayOrder: order };
  if (group === "caseStudies") return { ...common, slug: "", brand: "", title: "", heroImage: blankPhoto(), galleryImages: [] };
  if (group === "awards") return { ...common, year: new Date().getFullYear().toString(), title: "" };
  if (group === "logos") return { ...common, name: "", src: "", alt: "" };
  return { ...common, name: "", role: "", photo: "", alt: "" };
}

export default function Dashboard({ initial, email }: { initial: SiteData; email: string }) {
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [tab, setTab] = useState<Tab>("Overview");
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [fisheyeSelection, setFisheyeSelection] = useState<string>("label");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [failed, setFailed] = useState(false);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [selectedEnquiryId, setSelectedEnquiryId] = useState("");
  const [enquiriesLoading, setEnquiriesLoading] = useState(false);
  const [enquiriesError, setEnquiriesError] = useState("");

  async function loadEnquiries() {
    setEnquiriesLoading(true);
    setEnquiriesError("");
    try {
      const response = await fetch("/api/admin/enquiries", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not load enquiries.");
      const list = Array.isArray(result.enquiries) ? (result.enquiries as EnquiryRecord[]) : [];
      setEnquiries(list);
      setSelectedEnquiryId(prev => (list.some(x => x.id === prev) ? prev : list[0]?.id || ""));
    } catch (cause) {
      setEnquiriesError((cause as Error).message);
    } finally {
      setEnquiriesLoading(false);
    }
  }

  useEffect(() => {
    if (tab === "Enquiries") void loadEnquiries();
  }, [tab]);

  async function changeEnquiryStatus(id: string, nextStatus: EnquiryStatus) {
    try {
      const response = await fetch("/api/admin/enquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: nextStatus }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update enquiry.");
      setEnquiries(prev => prev.map(item => (item.id === id ? result.enquiry : item)));
    } catch (cause) {
      setEnquiriesError((cause as Error).message);
    }
  }

  async function removeEnquiry(id: string) {
    if (!confirm("Delete this enquiry from the local inbox?")) return;
    try {
      const response = await fetch("/api/admin/enquiries", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not delete enquiry.");
      setEnquiries(prev => {
        const next = prev.filter(item => item.id !== id);
        if (selectedEnquiryId === id) setSelectedEnquiryId(next[0]?.id || "");
        return next;
      });
    } catch (cause) {
      setEnquiriesError((cause as Error).message);
    }
  }

  function mutate(update: (next: SiteData) => void) { setData(previous => { const next = structuredClone(previous); update(next); return next; }); setDirty(true); setFeedback(""); }
  function at(path: (string | number)[], value: unknown) { mutate(next => { let target: Record<string | number, unknown> = next as unknown as Record<string, unknown>; for (const key of path.slice(0, -1)) target = target[key] as Record<string | number, unknown>; target[path[path.length - 1]] = value; }); }
  function updateItem(group: Collection, id: string, changes: Record<string, unknown>) { mutate(next => { const item = (next[group] as Entry[]).find(x => x.id === id); if (item) Object.assign(item, changes); }); }
  function move(group: Collection, id: string, direction: number) { mutate(next => { const list = (next[group] as Entry[]).sort((a, b) => a.order - b.order); const index = list.findIndex(x => x.id === id); const target = index + direction; if (target < 0 || target >= list.length) return; [list[index], list[target]] = [list[target], list[index]]; list.forEach((item, i) => { item.order = i; if (group === "categories") (item as CategoryEntry).displayOrder = i; }); }); }
  function updateFisheye(id: string, changes: Partial<FisheyeItem>) { mutate(next => { const item = next.fisheye.items.find(x => x.id === id); if (item) Object.assign(item, changes); }); }
  function moveFisheye(id: string, direction: number) { mutate(next => { const list = [...next.fisheye.items].sort((a, b) => a.order - b.order); const index = list.findIndex(x => x.id === id); const target = index + direction; if (target < 0 || target >= list.length) return; [list[index], list[target]] = [list[target], list[index]]; list.forEach((item, i) => { item.order = i; }); }); }
  async function save() {
    setSaving(true); setFeedback(""); setFailed(false);
    try {
      const response = await fetch("/api/admin/content", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save changes.");
      setData(result); setDirty(false); setFeedback("Saved. Published changes are live."); router.refresh();
    } catch (cause) { setFailed(true); setFeedback((cause as Error).message); } finally { setSaving(false); }
  }
  async function signOut() { await fetch("/api/admin/session", { method: "DELETE" }); router.push("/admin/login"); router.refresh(); }

  const group = groups[tab];
  const items = group ? [...(data[group] as Entry[])].sort((a, b) => a.order - b.order) : [];
  const activeId = group ? selected[group] || items[0]?.id : "";
  const active = items.find(x => x.id === activeId);
  const fisheyeItems = [...data.fisheye.items].sort((a, b) => a.order - b.order);
  const activeTile = fisheyeItems.find(x => x.id === fisheyeSelection);
  const activeTileIndex = activeTile ? fisheyeItems.indexOf(activeTile) : -1;
  const activeEnquiry = enquiries.find(x => x.id === selectedEnquiryId);
  function edit(value: string, key: string) { if (group && active) updateItem(group, active.id, { [key]: value }); }

  return <main className="admin-shell">
    <aside className="admin-sidebar"><Link href="/" className="admin-brand">ROCK<span>CASTLE</span><small>CONTENT STUDIO</small></Link>
      <nav aria-label="Admin sections">{tabs.map(name => <button type="button" key={name} className={name === tab ? "active" : ""} onClick={() => setTab(name)}>{name}</button>)}</nav>
      <div className="admin-sidebar-bottom"><span>{email}</span><button type="button" onClick={signOut}>Sign out â†—</button></div>
    </aside>
    <div className="admin-main"><header className="admin-topbar"><div><span className="admin-eyebrow">Website management</span><h1>{tab}<span>.</span></h1></div><div className="admin-save-area"><span className={failed ? "admin-error" : ""} role="status">{feedback || (dirty ? "Unsaved changes" : "All changes saved")}</span><button type="button" className="admin-save" onClick={save} disabled={!dirty || saving}>{saving ? "Savingâ€¦" : "Save changes â†—"}</button></div></header>
      <div className="admin-content">
        {tab === "Overview" && <div className="admin-overview"><p className="admin-lead">Create, arrange and publish the content people see on Rock Castle.</p><div className="admin-stat-grid">{(["categories", "caseStudies", "awards", "logos", "team"] as Collection[]).map(key => <div className="admin-stat" key={key}><strong>{data[key].filter(x => x.status === "published").length}</strong><span>{key === "caseStudies" ? "Published case studies" : `Published ${key}`}</span></div>)}</div><div className="admin-panel"><h2>How publishing works</h2><p>Make edits, choose Published or Draft for each entry, then select Save changes. Draft entries stay in the editor and are hidden from the public site. Reordering takes effect when you save. Use Fisheye grid to update the 4×2 Featured grid on the homepage.</p><p>Images need alt text. Uploads are stored immediately; add them to an entry and save to place them on the site.</p><Link href="/" target="_blank">Open live website â†—</Link></div></div>}
        {tab === "Enquiries" && <div className="admin-collection"><div className="admin-list"><div className="admin-list-heading"><h2>Enquiries</h2><button type="button" onClick={() => void loadEnquiries()} disabled={enquiriesLoading}>{enquiriesLoading ? "Loading…" : "Refresh"}</button></div>{enquiriesError && <p className="admin-error">{enquiriesError}</p>}{!enquiriesLoading && enquiries.length === 0 && <p className="admin-note">No enquiries saved locally yet. Submissions from the Contact page appear here.</p>}{enquiries.map(item => <button type="button" key={item.id} className={`admin-list-item ${item.id === selectedEnquiryId ? "selected" : ""}`} onClick={() => setSelectedEnquiryId(item.id)}><span>{item.values.company || item.values.name || item.reference}<small>{item.values.name} · {new Date(item.submittedAt).toLocaleDateString()}</small></span><em className={item.status === "reviewed" ? "published" : ""}>{item.status}</em></button>)}</div>
          <div className="admin-editor">{activeEnquiry ? <><div className="admin-editor-head"><div><span className="admin-eyebrow">Enquiry · {activeEnquiry.reference}</span><h2>{activeEnquiry.values.company || activeEnquiry.values.name}</h2><small>{new Date(activeEnquiry.submittedAt).toLocaleString()}</small></div><div className="admin-inline-actions">{activeEnquiry.status !== "reviewed" && <button type="button" onClick={() => void changeEnquiryStatus(activeEnquiry.id, "reviewed")}>Mark reviewed</button>}{activeEnquiry.status !== "archived" && <button type="button" onClick={() => void changeEnquiryStatus(activeEnquiry.id, "archived")}>Archive</button>}{activeEnquiry.status !== "new" && <button type="button" onClick={() => void changeEnquiryStatus(activeEnquiry.id, "new")}>Mark new</button>}<button type="button" className="danger" onClick={() => void removeEnquiry(activeEnquiry.id)}>Delete</button></div></div>
            <div className="admin-enquiry-grid">
              <div><strong>Contact Name</strong><span>{activeEnquiry.values.name || "—"}</span></div>
              <div><strong>Company / Brand</strong><span>{activeEnquiry.values.company || "—"}</span></div>
              <div><strong>Email</strong><span>{activeEnquiry.values.email ? <a href={`mailto:${activeEnquiry.values.email}`}>{activeEnquiry.values.email}</a> : "—"}</span></div>
              <div><strong>Phone / WhatsApp</strong><span>{activeEnquiry.values.phone || "—"}</span></div>
              <div><strong>Preferred Contact</strong><span>{activeEnquiry.values.preferredContact || "—"}</span></div>
              <div><strong>Referral Source</strong><span>{activeEnquiry.values.referralSource || "—"}</span></div>
              <div><strong>NDA Requested</strong><span>{activeEnquiry.values.ndaRequired || "No"}</span></div>
              <div><strong>Reference Link</strong><span>{activeEnquiry.values.referenceUrl ? <a href={activeEnquiry.values.referenceUrl} target="_blank" rel="noreferrer">{activeEnquiry.values.referenceUrl}</a> : "—"}</span></div>
            </div>
            <div className="admin-enquiry-brief"><strong>Requirement Details / Brief</strong><p>{activeEnquiry.values.message}</p></div>
          </> : <div className="admin-empty">Select an enquiry to view its brief details.</div>}</div></div>}
        {tab === "Fisheye grid" && <div className="admin-collection"><div className="admin-list"><div className="admin-list-heading"><h2>Fisheye grid</h2></div>
          <button type="button" className={`admin-list-item ${fisheyeSelection === "label" ? "selected" : ""}`} onClick={() => setFisheyeSelection("label")}><span>Text tile<small>Slot {data.fisheye.label.position + 1} · {data.fisheye.label.kicker}</small></span><em className="published">tile</em></button>
          {fisheyeItems.map((item, index) => <button type="button" key={item.id} className={`admin-list-item ${fisheyeSelection === item.id ? "selected" : ""}`} onClick={() => setFisheyeSelection(item.id)}><span>{String(index + 1).padStart(2, "0")} · {item.title || "Untitled"}<small>{item.category}</small></span><em className="published">live</em></button>)}
        </div><div className="admin-editor">
          {fisheyeSelection === "label" ? <>
            <div className="admin-editor-head"><div><span className="admin-eyebrow">Fisheye grid / Text tile</span><h2>{data.fisheye.label.title || "Text tile"}</h2></div></div>
            <p className="admin-note">This text tile sits inside the 4×2 Fisheye grid on the homepage (slot 1 is top-left on desktop).</p>
            <Field label="Kicker" value={data.fisheye.label.kicker} onChange={v => at(["fisheye", "label", "kicker"], v)} />
            <Field label="Heading" value={data.fisheye.label.title} onChange={v => at(["fisheye", "label", "title"], v)} />
            <Field label="Bottom caption" value={data.fisheye.label.caption} onChange={v => at(["fisheye", "label", "caption"], v)} />
            <label className="admin-field"><span>Grid slot position</span><select value={data.fisheye.label.position} onChange={e => at(["fisheye", "label", "position"], Number(e.target.value))}>{Array.from({ length: 8 }, (_, i) => <option key={i} value={i}>Slot {i + 1}{i === 0 ? " (Top left · default)" : ""}</option>)}</select></label>
          </> : activeTile ? <>
            <div className="admin-editor-head"><div><span className="admin-eyebrow">Fisheye grid / Photo {String(activeTileIndex + 1).padStart(2, "0")}</span><h2>{activeTile.title || "Untitled"}</h2></div><div className="admin-inline-actions"><button type="button" disabled={activeTileIndex === 0} onClick={() => moveFisheye(activeTile.id, -1)}>↑ Up</button><button type="button" disabled={activeTileIndex === fisheyeItems.length - 1} onClick={() => moveFisheye(activeTile.id, 1)}>↓ Down</button></div></div>
            <div className="admin-two"><Field label="Title" value={activeTile.title} onChange={v => updateFisheye(activeTile.id, { title: v })} /><Field label="Category label" value={activeTile.category} onChange={v => updateFisheye(activeTile.id, { category: v })} /></div>
            <PhotoInput key={activeTile.id} label="Photo" photo={activeTile.image} onChange={photo => updateFisheye(activeTile.id, { image: photo })} />
          </> : <div className="admin-empty">Choose a tile to edit.</div>}
        </div></div>}
        {group && <div className="admin-collection"><div className="admin-list"><div className="admin-list-heading"><h2>{tab}</h2><button type="button" onClick={() => { const item = newEntry(group, items.length); mutate(next => { (next[group] as Entry[]).push(item); }); setSelected(previous => ({ ...previous, [group]: item.id })); }}>+ Add new</button></div>{items.length === 0 && <p>No entries yet.</p>}{items.map(item => <button type="button" key={item.id} className={`admin-list-item ${item.id === activeId ? "selected" : ""}`} onClick={() => setSelected(previous => ({ ...previous, [group]: item.id }))}><span>{entryTitle(item) || "Untitled"}<small>{"brand" in item ? item.brand : "role" in item ? item.role : ""}</small></span><em className={item.status}>{item.status}</em></button>)}</div>
          <div className="admin-editor">{active ? <><div className="admin-editor-head"><div><span className="admin-eyebrow">{tab} / Entry</span><h2>{entryTitle(active) || "New entry"}</h2></div><div className="admin-inline-actions"><button type="button" disabled={items.indexOf(active) === 0} onClick={() => move(group, active.id, -1)}>â†‘ Up</button><button type="button" disabled={items.indexOf(active) === items.length - 1} onClick={() => move(group, active.id, 1)}>â†“ Down</button><button type="button" className="danger" onClick={() => { if (!confirm(`Remove ${entryTitle(active) || "this entry"}? This takes effect when you save.`)) return; mutate(next => { (next[group] as Entry[]) = (next[group] as Entry[]).filter(x => x.id !== active.id); }); setSelected(previous => ({ ...previous, [group]: "" })); }}>Remove</button></div></div>
            <div className="admin-publish"><span className={active.status === "published" ? "live" : "draft"}>{active.status === "published" ? "â— Published" : "â—‹ Draft"}</span><button type="button" onClick={() => updateItem(group, active.id, { status: active.status === "published" ? "draft" : "published" })}>{active.status === "published" ? "Move to draft" : "Publish entry"}</button><small>Save changes to update the website.</small></div>
            {group === "categories" && <><Field label="Category title" value={(active as CategoryEntry).title} onChange={v => edit(v, "title")} /><Field label="URL slug" value={(active as CategoryEntry).slug} onChange={v => edit(v.toLowerCase().replace(/[^a-z0-9-]/g, "-"), "slug")} hint="Old URLs redirect to the new slug after saving." /><Field label="Short description" value={(active as CategoryEntry).shortDescription} onChange={v => edit(v, "shortDescription")} multiline /><Field label="Services" value={(active as CategoryEntry).services} onChange={v => edit(v, "services")} multiline /><PhotoInput label="Featured cover" photo={(active as CategoryEntry).coverImage} onChange={photo => updateItem(group, active.id, { coverImage: photo })} /><GalleryEditor photos={(active as CategoryEntry).galleryImages} onChange={photos => updateItem(group, active.id, { galleryImages: photos })} /></>}
            {group === "caseStudies" && <><div className="admin-two"><Field label="Brand" value={(active as StudyEntry).brand} onChange={v => edit(v, "brand")} /><Field label="Project title" value={(active as StudyEntry).title} onChange={v => edit(v, "title")} /></div><Field label="Hero tagline (optional italic line 2)" value={(active as StudyEntry).heroTagline || ""} onChange={v => edit(v, "heroTagline")} /><Field label="URL slug" value={(active as StudyEntry).slug} onChange={v => edit(v.toLowerCase().replace(/[^a-z0-9-]/g, "-"), "slug")} hint="Old URLs redirect to the new slug after saving." /><PhotoInput label="Hero image" photo={(active as StudyEntry).heroImage} onChange={photo => updateItem(group, active.id, { heroImage: photo })} />{studyTextFields.map(field => <Field key={field.key} label={field.label} value={(active as StudyEntry)[field.key] || ""} onChange={v => edit(v, field.key)} multiline={field.multiline} />)}<MediaInput label="Project film" kind="video" src={(active as StudyEntry).video || ""} onChange={result => edit(result.src, "video")} />{studyPhotoGroups.map(photoGroup => <GalleryEditor key={photoGroup.key} title={photoGroup.title} photos={(active as StudyEntry)[photoGroup.key] || []} onChange={photos => updateItem(group, active.id, { [photoGroup.key]: photos })} />)}</>}
            {group === "awards" && <div className="admin-two"><Field label="Year" value={(active as AwardEntry).year} onChange={v => edit(v, "year")} /><Field label="Award title" value={(active as AwardEntry).title} onChange={v => edit(v, "title")} /></div>}
            {group === "logos" && <><Field label="Client name" value={(active as LogoEntry).name} onChange={v => edit(v, "name")} /><MediaInput label="Client logo" src={(active as LogoEntry).src} alt={(active as LogoEntry).alt} onChange={result => updateItem(group, active.id, { src: result.src, alt: result.alt ?? (active as LogoEntry).alt })} /></>}
            {group === "team" && <><p className="admin-note">Published entries fill the R, O, C and K portrait slots in groups of four across scroll stages (slots 1–4 appear first, then 5–8 on the next scroll).</p><div className="admin-two"><Field label="Name" value={(active as TeamEntry).name} onChange={v => edit(v, "name")} /><Field label="Role" value={(active as TeamEntry).role} onChange={v => edit(v, "role")} /></div><MediaInput label="Portrait" src={(active as TeamEntry).photo} alt={(active as TeamEntry).alt} onChange={result => updateItem(group, active.id, { photo: result.src, alt: result.alt ?? (active as TeamEntry).alt })} /><div className="admin-two"><Field label="LinkedIn URL" value={(active as TeamEntry).linkedin || ""} onChange={v => edit(v, "linkedin")} /><Field label="Instagram URL" value={(active as TeamEntry).instagram || ""} onChange={v => edit(v, "instagram")} /></div></>}
            {"slug" in active && active.status === "published" && <a href={`/${group === "categories" ? "categories" : "case-studies"}/${active.slug}`} target="_blank" rel="noreferrer" className="admin-preview-link">Preview public page â†—</a>}
          </> : <div className="admin-empty">Choose an entry or add a new one.</div>}</div></div>}
        {tab === "Hero & video" && <div className="admin-panel admin-settings"><h2>Hero media</h2><p>Desktop video and poster appear on the opening screen. Mobile media is used on portrait screens when supplied.</p><MediaInput label="Desktop hero video" kind="video" src={data.videoSources.desktop} onChange={r => at(["videoSources", "desktop"], r.src)} /><PhotoInput label="Desktop hero poster" photo={{ src: data.videoSources.poster, alt: "Hero video poster", width: 1, height: 1 }} onChange={r => at(["videoSources", "poster"], r.src)} /><MediaInput label="Mobile hero video (optional)" kind="video" src={data.videoSources.mobile} onChange={r => at(["videoSources", "mobile"], r.src)} /><PhotoInput label="Mobile hero poster (optional)" photo={{ src: data.videoSources.mobilePoster, alt: "Mobile hero poster", width: 1, height: 1 }} onChange={r => at(["videoSources", "mobilePoster"], r.src)} /><h2>Beyond the Stage</h2><p>The vertical phone video in the Beyond the Stage section.</p><MediaInput label="Phone video" kind="video" src={data.videoSources.social} onChange={r => at(["videoSources", "social"], r.src)} /></div>}
        {tab === "Section copy" && <div className="admin-panel admin-settings"><h2>Who we are</h2><Field label="Section label" value={data.about.label} onChange={v => at(["about", "label"], v)} /><div className="admin-two"><Field label="Title line 1" value={data.about.title[0]} onChange={v => at(["about", "title", 0], v)} /><Field label="Title line 2" value={data.about.title[1]} onChange={v => at(["about", "title", 1], v)} /></div><Field label="Introduction" value={data.about.intro} onChange={v => at(["about", "intro"], v)} multiline /><div className="admin-two"><Field label="Closing line 1" value={data.about.sub[0]} onChange={v => at(["about", "sub", 0], v)} /><Field label="Closing line 2" value={data.about.sub[1]} onChange={v => at(["about", "sub", 1], v)} /></div><h2>Case studies section</h2><div className="admin-two"><Field label="Heading line 1" value={data.storyIntro.line1} onChange={v => at(["storyIntro", "line1"], v)} /><Field label="Heading line 2" value={data.storyIntro.line2} onChange={v => at(["storyIntro", "line2"], v)} /></div><Field label="Description" value={data.storyIntro.desc} onChange={v => at(["storyIntro", "desc"], v)} multiline /><h2>Beyond the Stage</h2><Field label="Section label" value={data.stats.label} onChange={v => at(["stats", "label"], v)} /><Field label="Heading" value={data.stats.heading} onChange={v => at(["stats", "heading"], v)} multiline /><Field label="Mobile label" value={data.stats.mobile.label} onChange={v => at(["stats", "mobile", "label"], v)} /><Field label="Mobile body" value={data.stats.mobile.body} onChange={v => at(["stats", "mobile", "body"], v)} multiline />{data.stats.figures.map((figure, i) => <div className="admin-two" key={i}><Field label={`Metric ${i + 1} label`} value={figure.label} onChange={v => at(["stats", "figures", i, "label"], v)} /><Field label="Value" value={figure.value} onChange={v => at(["stats", "figures", i, "value"], v)} /></div>)}</div>}
        {tab === "Contact & social" && <div className="admin-panel admin-settings"><h2>Contact information</h2><p>These details appear in the footer and contact form.</p><Field label="Primary phone" value={data.footer.contact.lines[0]} onChange={v => at(["footer", "contact", "lines", 0], v)} /><Field label="Email" value={data.footer.contact.lines[1]} onChange={v => at(["footer", "contact", "lines", 1], v)} type="email" /><Field label="Secondary phone" value={data.footer.contact.lines[2]} onChange={v => at(["footer", "contact", "lines", 2], v)} /><Field label="WhatsApp number" value={data.whatsappNumber} onChange={v => at(["whatsappNumber"], v)} hint="International digits, for example +919717733823. Leave empty to hide the button." /><h2>Office address</h2>{data.footer.office.lines.map((line, i) => <Field key={i} label={`Address line ${i + 1}`} value={line} onChange={v => at(["footer", "office", "lines", i], v)} />)}<div className="admin-inline-actions"><button type="button" onClick={() => at(["footer", "office", "lines"], [...data.footer.office.lines, ""])}>+ Add line</button><button type="button" className="danger" disabled={data.footer.office.lines.length <= 1} onClick={() => { if (confirm("Remove the last address line?")) at(["footer", "office", "lines"], data.footer.office.lines.slice(0, -1)); }}>Remove last line</button></div><h2>Social links</h2><Field label="LinkedIn" value={data.social.linkedin} onChange={v => at(["social", "linkedin"], v)} type="url" /><Field label="Instagram" value={data.social.instagram} onChange={v => at(["social", "instagram"], v)} type="url" /><Toggle label="Show Instagram link in Beyond the Stage" checked={data.social.showInstagram} onChange={v => at(["social", "showInstagram"], v)} /><h2>Contact section copy</h2><Field label="Heading" value={data.contact.heading} onChange={v => at(["contact", "heading"], v)} multiline /><Field label="Subheading" value={data.contact.subheading} onChange={v => at(["contact", "subheading"], v)} /><Field label="Button text" value={data.contact.cta} onChange={v => at(["contact", "cta"], v)} /></div>}
      </div>
    </div>
  </main>;
}
