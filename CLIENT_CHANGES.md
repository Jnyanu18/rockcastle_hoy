# Rock Castle client changes

20 December 2026 · Local production build · No deployment or push

The homepage now leads from the reel and full introduction into business categories, then into the existing client marquee. The subsequent sequence remains Beyond the Stage, Behind every experience, Awards, Our Team and the footer. Featured opens galleries. Behind every experience opens individual case studies.

**Launch dependency** — Online enquiries require a receiving endpoint. Until one is configured, visitors see an explanation, a user-initiated copy action and the existing email address. WhatsApp remains hidden. No live enquiry was sent.

## Requirement register

| Request | Status | Implementation and decisions |
| --- | --- | --- |
| 00 · Baseline | COMPLETED | Inspected App Router pages, sections, dependencies, CSS, media and existing links. Ran the original development server, captured desktop and mobile views and built before editing. |
| 00 · Git history | NOT APPLICABLE | This download has no `.git` folder. Compared source files against a pre-install snapshot using `git diff --no-index`. All original public files were retained byte for byte. |
| Design constraints | COMPLETED | Kept the centered header artwork, palette, Poppins, editorial layouts, opening sequence, smooth scroll and existing section animations. Both existing yellow tokens resolve to `#ee7d2e`. No Neue Montreal or licensed handwriting files were present. |
| 01 · Hero typography | COMPLETED | The original handwritten ROCK sketch writes in a repeating orange stroke animation above individually staggered white CASTLE letters. A faint ROCK outline and readable CASTLE remain visible throughout the cycle. The old rotating centerpiece stays off the hero and the header logo is unchanged. |
| 01 · Final lettering | AWAITING CLIENT APPROVAL | Review the new sketch and timing or supply an approved webfont with web-use rights. |
| 02 · Player | COMPLETED | One selected source per viewport, full-viewport cover preview and player, the original rotating Play/Video badge following the mouse, touch and keyboard access, muted preview, poster, inline playback, play, pause, mute, seek, focus, Escape and close. The player includes Fit/Fill and native fullscreen controls. Fit reveals the full landscape frame on tall screens. The player retains pause intent and playback time on source changes. |
| 02 · Mobile edit | AWAITING CLIENT CONTENT | The landscape reel is the fallback. Cover scaling crops edges on portrait screens. The Fit control in the player shows the entire frame. The other movie is a separate anniversary film. No dedicated portrait reel was inferred. |
| 03 · Who We Are | COMPLETED | Kept the complete live introduction in configuration. Removed Read more, the associated arrows and unused button styling. Reduced excess mobile space while retaining space for the stage drawing. |
| 03 · Remove detail route | NOT APPLICABLE | The original CTA pointed to a fragment. No dedicated Who We Are route existed. |
| 03 · Final introduction | AWAITING CLIENT CONTENT | Existing wording stays in place pending replacement. |
| 04.1 · Primary categories | PARTIALLY COMPLETED | Four verified filter matches ship in order. The grid supports seven as two rows of four and three. Three category names, descriptions and image sets are still missing. |
| 04.2–04.3 · Fisheye, touch and keyboard | COMPLETED | The focused or hovered tile grows within a fixed-width row. Neighbor weights depend on distance. Widths ease back on exit without a React render per pointer movement. Touch and reduced-motion layouts use direct links. |
| 04.2 · Concept reference | AWAITING CLIENT APPROVAL | No matching reference or implementation was found in the supplied repository. Review the configurable geometry and expansion. |
| 04.4 · Filter | AWAITING CLIENT APPROVAL | Kept the filter working and enabled. Removal remains a switch. |
| 05 · Category template | COMPLETED | One statically generated detail template, heading, short service copy, responsive gallery, return links, site header and footer, missing-image fallback and 404 handling. No project narratives or nested pages. |
| 05 · Final photography | AWAITING CLIENT CONTENT | Current images come from the existing collection and stills from supplied films. Higher-resolution category-specific selections would improve large-screen detail. |
| 06 · Our Clients | COMPLETED | Moved the single Clients instance immediately after Featured. Preserved all 20 logos and the scrolling marquee. Constrained logo bounds and exposed a static wrapping list in reduced motion. |
| 07 · Navigation | COMPLETED | Shared link data for desktop and mobile. Added Our Clients and used Featured and Our Team. The former Services target contains the project rail, so it is labeled Case Studies. The original `#services` anchor still works. The centered logo remains intact. Added Escape, focus containment, restoration, responsive dismissal, scroll unlock and working return links. |
| 07 · Service naming | AWAITING CLIENT APPROVAL | No standalone services section exists. Confirm the Case Studies label or supply a different approved label for that destination. |
| 08 · Social | COMPLETED | Monochrome reactions, restrained hover states, accessible platform links, safe external targets and larger touch areas. The existing Instagram CTA remains visible. |
| 08 · Instagram removal | AWAITING CLIENT APPROVAL | The follow CTA has its own visibility control. |
| 09.1 · Case cards | COMPLETED | Preserved the horizontal rail and editorial heading. The book and plane drawing now sits beside the description on wide screens and below it on small screens. Three larger, fully linked images reveal names from below with a small zoom. Names remain visible on touch and with reduced motion. Native touch scrolling and mouse drag are supported. |
| 09.2 · Case template | COMPLETED | Redesigned all three individual case-study pages with a large lead image, editorial project overview, optional gallery and film, and a linked next project. Empty content blocks are omitted. The anniversary and Green Wheels portrait images use a soft image backdrop in wide frames. |
| 09.2 · Case content | AWAITING CLIENT CONTENT | Current selections use myTrident and Rock Castle footage plus the existing Green Wheels entry. The old story data labels its images and copy as provisional. Confirm project selection, especially Green Wheels, supply approved briefs, challenges, results and additional photos. Generic placeholder client identities and unverified metrics were excluded. |
| 09.2 · Case design | AWAITING CLIENT APPROVAL | The final design reference was absent. Review the current shared editorial template. |
| 10 · Awards | COMPLETED | Preserved the artwork, content and default animation. Fixed the reduced-motion track so all five awards remain visible without movement or duplicated entries. |
| 11.1–11.3 · ROCK team | COMPLETED | The four original-color letters each keep their assigned portrait and caption at every viewport width. The letters stay in one row above 640px and reflow into two rows at 640px and below. The team pager and slide transitions were removed. |
| 11.4–11.5 · Profiles | AWAITING CLIENT CONTENT | Two named people and two production teams are supplied. No invented profiles. With four entries the desktop view has one group and hides arrows. Additional entries enable them. LinkedIn and optional Instagram links render only for supplied URLs. |
| 12 · Footer | COMPLETED | Preserved the three-column layout, brand image and desktop reveal. Improved narrow-screen wrapping and resize cleanup. Address, both telephone links and email are sourced from the existing footer. |
| 12 · External confirmation | PARTIALLY COMPLETED | Instagram returned HTTP 200. LinkedIn returned HTTP 999 to automated verification. Verify the profile in a normal signed-in browser. Ownership of the accounts, phone service and email delivery were not independently verified. No additional footer redesign was assumed. |
| 13.1 · Lead capture | COMPLETED | Shared configurable form on the contact pages and in the drawer. Client and server validation, focus, Escape, loading, duplicate-submit guard, errors, preserved input, honeypot and a server-side forwarding handler. Success requires acceptance by the receiver. |
| 13.1 · Destination | AWAITING CLIENT CONTENT | Provide the receiving HTTPS endpoint and any bearer token. Production receipt and downstream storage cannot be verified until connected. |
| 13.1 · Placement | AWAITING CLIENT APPROVAL | Right-side drawer by default. The standalone contact page remains available. |
| 13.2 · WhatsApp | AWAITING CLIENT CONTENT | Supply the official international number and approve the opening message and button behavior. No phone number was assumed to be WhatsApp-enabled. |
| 14 · Editable content | COMPLETED | Content lives in typed project files. No CMS, stock imagery, paid service or additional animation library was introduced. |
| 15 · Motion and performance | COMPLETED | Retained GSAP, ScrollTrigger, Lenis, CSS and Framer Motion. Fixed double navigation offsets, cleaned up timers, observers, detached magnetic bindings and tweens, eliminated duplicate cursor tickers, removed eager offscreen media playback and prevented unused detail CSS preloads. |
| 16 · Responsive QA | COMPLETED | Playwright Chromium checks covered all 13 requested viewport sizes. See scope below. |
| 17 · Production verification | COMPLETED | Lint, type check, production build, route and asset checks, browser interactions, before and after review and source comparison completed locally. |
| 17 · Pre-existing automated suite | NOT APPLICABLE | No test script or existing test suite was supplied. Additional Playwright and local logic checks were run independently. |

## Routes and removed behavior

- `/` retains the homepage. `/#about`, `/#recent-experiences`, `/#clients`, `/#stats`, `/#services`, `/#awards` and `/#leadership` are the section targets. `/#contact` opens Contact. Legacy work, team and capabilities fragments are mapped in `SmoothScroll.tsx`.
- `/categories/events`, `/categories/activation`, `/categories/exhibition` and `/categories/creative-strategy` use `app/categories/[slug]/page.tsx`.
- `/case-studies/mytrident-home-furnishing-show`, `/case-studies/green-wheels-bike-festival` and `/case-studies/rock-castle-13th-anniversary` use `app/case-studies/[slug]/page.tsx`.
- `/contact` and `/connect` remain valid. `GET /api/enquiries` reports availability only. `POST /api/enquiries` accepts validated JSON.
- No route was deleted. The former Featured project buttons, placeholder caption, homepage story-viewer launch, Read more link, duplicate menu CTA and simulated submission timer are gone. The legacy viewer and data remain available in the repository. The existing mobile toggle artwork was retained.

## Editing guide

### Categories and case studies

1. Put approved local images under `public/rx/` or `public/stills/`. Reference them with a leading slash and no `public` prefix. Use a new filename for replaced imagery to invalidate cached renditions.
2. In `data/portfolio.ts` append one `Category` object per approved category. Set a unique `id`, URL-safe `slug`, `title`, `displayOrder`, `shortDescription`, `services`, `coverImage` and `galleryImages`. Use `{ src, alt, width, height }` with actual pixel dimensions. Use an empty gallery array to fall back to the cover. The list also populates the form’s service selector.
3. Set `featured.showFilters` to `false` to hide the filter. Adjust `featured.expansion` for the desktop effect. The default is `0.85`. The narrow layout changes at 960px and 560px.
4. Edit `caseStudies` separately. Each record needs `slug`, `brand`, `title` and `heroImage`. Add only supported values for `introduction`, `brief`, `assignment`, `challenges`, `strategy`, `execution`, `results`, `galleryImages` and `video`. Remove optional keys when unavailable. Rebuild after changing slugs or data.
5. The landscape stills are from `public/rockcastle.mp4` at 43, 50, 53, 59, 60 and 64 seconds, exported for the source’s 16:9 display ratio. The portrait stills are from `public/video1.mp4` at 5, 19 and 21 seconds. They are previews from existing footage, so full-resolution client photos are preferable for final galleries.

### Hero, team, footer and social

- In `lib/content.ts` set `videoSources.mobile` and `mobilePoster` to local paths for the approved mobile edit. Leave them empty to use `desktop` and `poster`. Adjust `mobileQuery` for the desired breakpoint. `social` inside `videoSources` is the separate vertical phone video.
- Edit `heroType.stroke` for the independent SVG word sketch. For a licensed font, add its WOFF2 file in `app/fonts/`, register it with `next/font/local` in `app/layout.tsx` using `variable: "--font-hand"`, apply that variable alongside the existing sans variable on `html`, then set `heroType.useHandFont` to `true`. Review the baseline, spacing and fit at 320px and desktop. The header image is independent.
- Update `about`, `navigation`, `clients.logos`, `stats`, `footer` and `social` in `lib/content.ts`. Footer contact lines are primary phone, email and secondary phone in that order. Toggle `social.showInstagram` to hide or restore the follow CTA without removing the Instagram profile link.
- In `data/team.ts` set `name`, `role` and `photo` for the four ROCK positions in R, O, C, K order. Store transparent, uncropped portraits in `public/team/`. Add approved HTTPS `linkedin` or `instagram` properties individually. Keep unused properties absent. Check each portrait against its fixed slot in `LETTER_SLOTS` within `components/sections/Leadership.tsx`.

### Enquiries and WhatsApp

Use the deployment environment or an untracked `.env.local` in the project root. Never prefix webhook credentials with `NEXT_PUBLIC_`.

| Setting | Value |
| --- | --- |
| `LEAD_WEBHOOK_URL` | Approved HTTPS receiver accepting a JSON POST. Redirects are rejected. Local loopback HTTP is supported during development. |
| `LEAD_WEBHOOK_TOKEN` | Optional server-only bearer token, without the word Bearer. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Confirmed international number of 8–15 digits with country code and optional leading plus, without spaces. Empty or invalid values hide the button. |

The receiver must accept the enabled keys `name`, `email`, `phone`, `company`, `service` and `message` and return a 2xx response only after accepting the lead. The request times out after ten seconds. There is no local database, queue or retry service. The receiver should handle rate limits and downstream delivery. When unavailable, the local copy action needs clipboard access and the visitor must send the email separately.

In `lib/enquiry.ts` edit `fields` for visibility, required flags, labels and limits. Set `contactConfig.presentation` to `"page"` to use the full page from navigation. Edit `contactConfig.whatsappMessage` to change the encoded greeting. Restart the server after environment changes and rebuild for browser-visible settings. Confirm receipt with an authorized test enquiry before launch.

## Verification

- **Toolchain** — Node 24.18.0, npm 11.8.0, Next 16.3.8 App Router, TypeScript 7, Tailwind 3 and Playwright 1.65.2 Chromium. The manifest also includes Three.js and React Three libraries. No new runtime dependencies were needed.
- **Baseline** — `npm ci`, `npm run dev` and `npm run build` succeeded. The original `npm run lint` invoked `next lint`, which treated `lint` as an invalid project directory. Replaced that command with the development-only Oxlint CLI.
- **Final** — `npm run lint`, `node_modules/.bin/tsc.cmd --noEmit` and `npm run build` succeeded. Next generated 14 static outputs including all seven detail pages. The API runs on the server. The final viewport and interaction runs recorded no console errors, warnings or failed resource requests.
- **Viewport checks** — 1920×1080, 1536×864, 1440×900, 1366×768, 1280×800, 1024×768, 768×1024, 430×932, 414×896, 390×844, 375×812, 360×800 and 320×568. Checked the homepage structure, desktop link clearance, typography bounds, visible image and team slots, reduced motion, relevant menu controls, inline player sizing, section order, overflow and representative category, case and contact routes at every size.
- **Full interactions** — At 1440×900 and 390×844, tested opening, pausing, seeking, resuming and closing the film, mobile orientation change, desktop hover and keyboard expansion, filter/reset, touch navigation, cross-page anchors, back/forward, case study reveal, menu locking and Escape, drawer validation, local fallback, simulated rejection and success, draft retention and duplicate prevention. Compared the SVG paths and their document positions before and after rapid mobile team changes. Checked the opening sequence, Lenis wheel movement, return home, legacy fragments, contact deep link and footer reveal separately.
- **Content and routes** — All ten page URLs loaded and refreshed. Three unknown URLs, including missing category and project slugs, returned 404 with a return link. All 56 public assets returned 200. Checked detail image decoding and internal destinations. Seven numeric categories split into four and three.
- **API** — Tested availability, missing destination (503), invalid fields (422), honeypot (400), content type, size and cross-site rejection. Local tests simulated upstream acceptance, failures and connection errors. No personal data was submitted to an external service. There was no pre-existing test runner.
- **Scope** — Chromium emulation is the extent of browser coverage. Physical iOS and Android devices, Safari, Firefox, a real mobile video swap, external inbox delivery, actual WhatsApp conversations and live LinkedIn access remain unverified. No production deployment or remote push was performed.

The follow-up was also checked on the 20 December 2026 production build. Lint, TypeScript and build passed. All 13 viewport checks passed without console errors. Mouse cursor tracking matched four points on the hero at desktop, tablet and compact landscape sizes. Touch and keyboard opened the player. Fit/Fill, pause, close, Escape and native fullscreen were tested in Chromium. The mobile team group changed and wrapped while all four colored paths kept their document positions. The full route and public asset audit passed again.\n\nThe restored Play/Video badge and repeating hero lettering were checked in Chromium on desktop and mobile. Desktop pointer tracking matched three positions. The original badge animations and the ROCK writing animation were present, and the player still opened and closed. Reduced-motion users see the complete wordmark without the writing cycle. Lint, TypeScript and the production build passed again.\n\n## Local screenshots

The linked JPEGs are in `.qa-shots/`, which the original repository ignores. Keep that folder with this report when sharing locally. Baseline captures used the dev server. Updated captures used the production server. The updated hero captures show the full-viewport film, restored Play/Video badge and animated handwritten wordmark at a readable point in its cycle.

| Section | Desktop 1440×900 | Mobile 390×844 |
| --- | --- | --- |
| Original hero | [Before](.qa-shots/before-1440-home.jpg) | [Before](.qa-shots/before-390-home.jpg) |
| Updated hero | [Fullscreen preview](.qa-shots/after-1440-animated-brand-final.jpg) | [Fullscreen preview](.qa-shots/after-390-animated-brand-final.jpg) |
| Player | [Paused](.qa-shots/after-1440-player-revised.jpg) | [Paused](.qa-shots/after-390-player-revised.jpg) |
| Who We Are | [Introduction](.qa-shots/after-1440-intro.jpg) | [Introduction](.qa-shots/after-390-about-final.jpg) |
| Original Featured | [Before](.qa-shots/before-1440-recent-experiences.jpg) | [Before](.qa-shots/before-390-recent-experiences.jpg) |
| Featured | [Default](.qa-shots/after-1440-normal-recent-experiences.jpg) · [Expanded](.qa-shots/after-1440-fisheye.jpg) | [Touch layout](.qa-shots/after-390-recent-experiences-final.jpg) |
| Gallery | [Exhibition](.qa-shots/after-1366-exhibition.jpg) (1366×768) | [Exhibition](.qa-shots/after-390-exhibition-normal.jpg) |
| Clients | [Marquee](.qa-shots/after-1440-normal-clients.jpg) | [Marquee](.qa-shots/after-390-clients-normal.jpg) |
| Case Studies | [Drawing below heading](.qa-shots/after-1440-services-final.jpg) | [Drawing below copy](.qa-shots/after-390-services-final.jpg) |
| Case detail, myTrident | [Desktop](.qa-shots/redesign-final-1440-mytrident-home-furnishing-show.jpg) | [Mobile](.qa-shots/redesign-final-390-mytrident-home-furnishing-show.jpg) |
| Case detail, Green Wheels | [Desktop](.qa-shots/redesign-final-1440-green-wheels-bike-festival.jpg) | [Mobile](.qa-shots/redesign-final-390-green-wheels-bike-festival.jpg) |
| Case detail, 13th Anniversary | [Desktop](.qa-shots/redesign-final-1440-rock-castle-13th-anniversary.jpg) | [Mobile](.qa-shots/redesign-final-390-rock-castle-13th-anniversary.jpg) |
| Original team | [Before](.qa-shots/before-1440-leadership.jpg) | [Before](.qa-shots/before-390-leadership.jpg) |
| Team | [Restored portraits at 1440px](.qa-shots/leadership-restored-final-1440.jpg) | [Lower K portrait at 390px](.qa-shots/leadership-k-bottom-final-390.jpg) |
| Contact | [Drawer](.qa-shots/after-1440-drawer.jpg) | [Menu](.qa-shots/after-390-menu.jpg) · [Drawer](.qa-shots/after-390-drawer.jpg) |
| Footer | [Reveal](.qa-shots/after-1440-normal-footer.jpg) | [Footer](.qa-shots/after-390-footer-normal.jpg) |

## File inventory

Paths are relative to the directory containing `package.json`. Generated dependencies, build output, local screenshots and temporary test files are excluded.

### Created

- **Project root** — `CLIENT_CHANGES.md`
- **app** — `not-found.tsx`
- **app/api/enquiries** — `route.ts`
- **app/case-studies/[slug]** — `page.tsx`
- **app/categories/[slug]** — `page.tsx`
- **components** — `CaseStudyPage.css`, `ContactDrawer.tsx`, `HeroType.tsx`, `PortfolioDetail.css`, `PortfolioDetail.tsx`, `PortfolioImage.tsx`
- **components/hooks** — `useOverlay.ts`
- **components/sections** — `BriefForm.css`, `StoryViewer.css`
- **data** — `portfolio.ts`, `team.ts`
- **lib** — `enquiry.ts`
- **public/stills** — `build.jpg`, `craft.jpg`, `crew.jpg`, `mytrident-design.jpg`, `mytrident-display.jpg`, `mytrident-entrance.jpg`, `mytrident-hall.jpg`, `mytrident-opening.jpg`, `mytrident-rooms.jpg`

### Removed from the hero\n\n- The rotating \`KineticLogo\` component is no longer mounted. Its original source remains in the repository for reference.\n\n### Modified

- **Project root** — `.gitignore`, `package-lock.json`, `package.json`
- **app** — `globals.css`, `layout.tsx`, `page.tsx`
- **components** — `Awards.css`, `Clients.css`, `Footer.css`, `Footer.jsx`, `Hero.tsx`, `HeroPlayCursor.tsx`, `HeroVideoModal.tsx`, `KineticLogo.css`, `KineticLogo.jsx`, `Navigation.css`, `Navigation.jsx`, `Process.tsx`, `SmoothScroll.tsx`, `Stats.css`, `Stats.tsx`, `ViewCursor.tsx`, `WhatsAppButton.tsx`
- **components/cinematics** — `cinematics.css`, `Cinematics.tsx`
- **components/figma** — `figma.css`, `FigmaSections.tsx`, `StageLineAnimation.css`
- **components/hooks** — `useMagnetic.js`
- **components/sections** — `BriefForm.tsx`, `Leadership.css`, `Leadership.tsx`, `RecentExperiences.css`, `RecentExperiences.tsx`, `ScrollingServices.css`, `ScrollingServices.tsx`, `StoryViewer.tsx`
- **lib** — `content.ts`

## Individual case-study redesign, 20 December 2026

The detail pages for myTrident, Green Wheels and Rock Castle's 13th Anniversary now follow the approved MadeByShape inspired direction. The pages use the existing peach canvas, orange accents, black type, navigation and footer. Each opens with a large project image, followed by the available project story, media, and a next-project link. Portrait source images retain their full composition within a softly extended image backdrop. The category pages and homepage Case Studies section keep their existing layouts.

The source material supports a short story for Green Wheels and the anniversary. No impact metrics, client quotes, or additional project claims were added. Better source photographs and approved project details would allow a richer final presentation.

The final production build, lint, and TypeScript checks passed. Playwright Chromium loaded all three pages at 1440, 390 and 320 pixels without horizontal overflow or page errors. At desktop and mobile widths, every next-project image loaded; both supplied films played and paused; the exhibition category page continued to load with its gallery. Full-page captures for every case at desktop and mobile widths are linked above.

## ROCK team layout follow-up, 20 December 2026

The responsive team carousel was removed. Alok, Pooja, Stage & Technical, and Live Production remain assigned to R, O, C, and K in one composition. The four letters fit in one row at 768px and above and reflow into a two-by-two composition at 640px and below. The portraits and names are present at every checked size, including the compressed browser width shown in the reference screenshots.

Lint, TypeScript and the production build passed. Playwright Chromium checked 1440, 980, 768, 640, 390 and 320 pixels. All four images and names were present, the pager was absent, no horizontal overflow occurred, and there were no page errors. Updated section captures are in `.qa-shots/leadership-all-four-*.jpg`.

## ROCK portrait placement follow-up, 20 December 2026

The original fuller portrait placement was restored for R, O and K while keeping the four-letter responsive layout. Alok fills the lower R, Pooja fills O, and the live production image covers the lower K. The R portrait mask now keeps Alok's face and shoulders intact. Lint, TypeScript and the production build passed. Chromium captures at 1440, 980, 390 and 320 pixels showed all four photos, no pager, and no horizontal overflow. The final desktop and phone captures are linked in the screenshot table.

The K image was enlarged again after a narrow browser review so the raised hands and audience occupy more of the letter. The latest 390px capture and the restarted local production preview at port 3180 show this adjustment. Lint, TypeScript and the production build passed again.

The K crop was then placed lower at the client's request, leaving the top orange while the hands and crowd fill the bottom. The latest local development preview at port 3180 serves this change; Chromium confirmed all four portraits, no horizontal overflow, and the updated SVG image position at 390px. Lint and TypeScript passed. A concurrent admin-dashboard change now requires Supabase storage during production prerendering, so a production rebuild could not complete without that separate configuration.
