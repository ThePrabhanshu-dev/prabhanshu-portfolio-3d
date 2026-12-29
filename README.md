# Prabhanshu — Instrument 01

Editorial 3D portfolio for **Prabhanshu Shukla**, full-stack engineer (India).
Not a template: an art-directed, hand-tuned site that treats the browser like a piece of hardware.

- **Live (GitHub Pages, after first push):** https://theprabhanshu-dev.github.io/prabhanshu-portfolio-3d/
- **Source:** https://github.com/ThePrabhanshu-dev/prabhanshu-portfolio-3d
- **Profile:** https://github.com/ThePrabhanshu-dev

---

## 1. Art direction

| Token | Value | Role |
| --- | --- | --- |
| Obsidian | `#121210` | Primary ground (warm charcoal, never pure black) |
| Paper | `#F1EDE6` | Contrasting tonal bands (Manifesto, Stack, Case-study drawer) |
| Bone | `#EAE6DF` | Ink on dark / hairlines at 14% |
| Graphite | `#161614` | Ink on paper / hairlines at 16% |
| Vermilion | `#E04A2A` | **One** signal colour: indices, active states, focus, the dial's index blade |

- **Type:** Syne (display, −0.04em tracking), Instrument Serif italic (tonal accents), DM Sans (body, ≤ 60ch),
  JetBrains Mono (labels, coordinates, timestamps). All served locally through Fontsource — no Google Fonts calls.
- **Surfaces:** sharp 0–2px corners, 1px architectural rules, a procedural film-grain layer (inline SVG noise, ~5% opacity),
  a gauge/scale motif that repeats in the hero dial, the process meter and the footer contour field.
- **Rhythm:** no two consecutive sections share a layout or a ground. Dark hero → paper manifesto → dark index →
  paper accordion → dark pinned timeline → darker ledger → dark contact → obsidian footer with shader.
- **Copy:** first-person, specific, no buzzwords, no invented clients, awards or stats. Every fact comes from the
  public GitHub profile or READMEs (checked December 2026).

## 2. The 3D: “Index Dial” (Instrument 01)

A bespoke procedural sculpture, built in code — no models, no HDRIs, no texture files:

- Brushed-aluminium base plate (procedural canvas roughness/bump map), three hex bolts, two anodised drums.
- **Custom GLSL** engraved scales: radial tick plates (`face.frag.glsl`) and side-wall tick rings (`ring.frag.glsl`) —
  90 + 60 ticks, bone inlays for every fifth tick, one vermilion zero notch per ring.
- Smoked glass lens with real transmission (IOR 1.48), bezel torus, and three stacked bone-ceramic prisms locked at 35° / 15° / −30°.
- A vermilion index blade on the rim and a soft contact-shadow blob; lighting from Lightformer studio strips (no remote HDRI).
- **Scroll choreography:** page scroll (0→1 over the pinned 200vh hero) orbits the camera from a three-quarter view to a
  specimen-sheet plan view, turns the dial, speeds both rings in opposite directions, raises the key light and warms its
  temperature, while the headline exits and a technical spec sheet enters.
- **Pointer:** damped tilt of the whole assembly; raycast hover on the ceramic core raises the cursor label to `TILT`
  and slides in an `A—01 · Bone ceramic × 3 over smoked glass` annotation.
- **Fallback:** no WebGL, or `prefers-reduced-motion` ⇒ a hand-drawn SVG schematic of the same dial (`FallbackArtifact.tsx`)
  plus SVG footer contours. Low-power devices get a lighter path (no transmission pass, DPR cap 1.5, 128px environment).

Other 3D moments:

- **Works preview plate** — a cursor-following 352×236 WebGL canvas with one shader, eight compositions
  (`preview.frag.glsl`: contour map, live grid, horizon, sky rails, dunes, arena rings, platform steps, printed page).
  Mounted lazily on first hover; the render loop sleeps when no row is active.
- **Footer contour field** — `contour.frag.glsl`: slow topographic isolines with a damped pointer ripple.

## 3. Sections

1. **Preloader** — `000 → 100`, driven by real readiness (fonts loaded, window loaded, first WebGL frame drawn), masked clip-path wipe.
2. **Hero** — asymmetric split: headline left, dial right; live IST clock, coordinates, availability, build tag, scroll cue.
3. **Manifesto** (`#manifesto`) — paper band, broken 12-column grid, operating notes and record.
4. **Selected works** (`#works`) — eight real repositories as a numbered index with a cursor-following shader preview,
   a **Plates** grid toggle (bespoke SVG posters per project), and a full **case-study drawer** (problem, approach,
   challenges, stack, GitHub + live links, next case). Keyboard: Esc closes, Tab is trapped, focus returns to the row.
5. **Capabilities & stack** (`#capabilities`) — paper band, typographic accordion (no icon cards): tools as a spec list, how they are used, where they shipped.
6. **Process** (`#process`) — four stages; scroll-pinned horizontal track on ≥ 960px (GSAP ScrollTrigger), vertical stack otherwise.
7. **Lab notes** (`#lab`) — compact workshop ledger linking to small real repos.
8. **Contact** (`#contact`) — copy-to-clipboard email, social links, validated form (honeypot, inline errors, focus management).
9. **Footer** — link columns, colophon, edge-to-edge fitted wordmark over the contour shader, back to top.

## 4. Tech stack

- **Vite 8** + **React 19** + **TypeScript 6 (strict)**
- **Three.js 0.188**, **@react-three/fiber 9**, **@react-three/drei 10**, custom **GLSL**
- **Lenis 1.3** smooth scroll (driven by the GSAP ticker) + **GSAP 3 / ScrollTrigger**
- **Fontsource** (Syne, Instrument Serif, DM Sans, JetBrains Mono) — self-hosted woff2
- **ESLint 9 flat config** with typescript-eslint + React Hooks rules
- No CSS framework, no state library, no analytics, no cookies, no runtime API keys.

## 5. Local development

```bash
npm install        # install dependencies
npm run dev        # http://localhost:3000
npm run build      # typecheck + production build → dist/
npm run preview    # serve dist/ on http://localhost:4173
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
```

Requirements: Node 20+ (CI uses Node 22).

## 6. Customisation — `src/data/siteConfig.ts`

Everything editable lives in **one typed file**. Two-minute updates:

| Field | What it controls |
| --- | --- |
| `name`, `shortName`, `wordmark`, `role` | Brand, nav label, footer wordmark |
| `availability`, `buildTag` | Hero status chip, preloader and footer build tag |
| `location.*` | Clock timezone, timezone label, coordinates and tooltip |
| `email`, `github`, `githubHandle`, `linkedin` | Contact copy button, form fallback, nav/footer links, JSON-LD |
| `nav[]` | Section links (label, `#anchor`, index) |
| `hero.*` | Eyebrow, headline lines (`headlineItalicLine` picks the serif line), standfirst, CTAs, cue, caption |
| `preloader.lines` | The three stage lines shown while assets load |
| `manifesto.*` | Heading lines + italic word, paragraphs, operating notes, record rows, signature |
| `projects[]` | The eight works: title, subtitle, discipline, year, role, stack, problem, approach[], challenges[], links, `variant` (0–7 preview shader), `plate` (0–7 grid poster) |
| `capabilities.items[]` | Accordion rows: code, title, summary, tools[], practice, shipped |
| `process.stages[]` | Stage index, title, lead, deliverables[], duration |
| `lab.notes[]` | Ledger entries: title, note, kind, year, href |
| `contact.form.formspreeEndpoint` / `web3formsKey` | **Empty by default.** Paste one to send the form without a mail app (see below) |
| `contact.form.*` | Labels, placeholders, button text, status and validation messages |
| `footer.*` | Colophon, rights, back-to-top label, column headings |

### Contact form wiring

1. **Formspree:** create a form at formspree.io, copy the endpoint (`https://formspree.io/f/xxxxxxx`) into `contact.form.formspreeEndpoint`.
2. **Web3Forms:** create an access key, paste it into `contact.form.web3formsKey`.
3. **Default (no key):** the form validates, then opens a pre-filled `mailto:` draft addressed to `siteConfig.email`.

No keys are stored anywhere else, and nothing is committed.

### Changing the 3D artefact

`src/components/three/DialArtifact.tsx` — framing constants sit in the `useFrame` block (`basePos`, `baseScale`, camera
`from`/`to`, `lookFrom`/`lookTo`). Materials are created once in `useMemo` and disposed on unmount. Shaders live in
`src/shaders/` and are imported with `?raw`.

## 7. Deployment

### GitHub Pages (included workflow)

`.github/workflows/deploy.yml` runs lint, typecheck, build and deploys `dist/` with `actions/deploy-pages` on every push to `main`.

Setup after the first push:

1. Repository → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Push to `main` (or run the workflow manually). The site appears at `https://<user>.github.io/prabhanshu-portfolio-3d/`.
3. `vite.config.ts` uses `base: './'`, so assets resolve under any sub-path; `public/404.html` is a self-contained styled
   not-found page that sends visitors back to the repository root; the workflow touches `dist/.nojekyll` so Pages skips Jekyll.

If you rename the repository or add a custom domain, update the absolute URLs in `index.html` (canonical, Open Graph,
JSON-LD), `public/robots.txt` and `public/sitemap.xml`.

### Vercel / Netlify / any static host

Framework preset **Vite**, build command `npm run build`, output directory `dist`. No environment variables required.

### Freebuff Sites

`deploy.json` + `sites/worker.mjs` serve `dist/` through `env.ASSETS`. Deploy with the Sites panel (Preview or Publish).

## 8. Performance notes

- 3D is code-split: `HeroScene`, `ProjectPreview` and `ContourField` load through `React.lazy`. The entry bundle stays
  small; Three.js + drei arrive as a separate lazily fetched chunk when the hero canvas becomes visible.
- `dpr={[1, 2]}` (1.5 on low-power devices); hero canvas loop is paused by `IntersectionObserver` (`frameloop="never"`
  when off-screen); preview and footer canvases pause the same way; preview canvas mounts on first hover only.
- Geometries and materials are created once and disposed on unmount (including generated canvas textures and shader materials).
- Pointer work is a single passive listener feeding plain objects; 3D reads them in `useFrame`, so pointer motion never re-renders React.
- Lenis runs on the GSAP ticker (`lagSmoothing(0)`) and updates ScrollTrigger from its scroll event.
- Fonts are preloaded woff2 subsets served from the same origin; only the weights used are requested by the browser.
- `prefers-reduced-motion` removes Lenis, pinning, grain drift, reveals and the WebGL hero (SVG schematic instead).

## 9. Accessibility & SEO

- Semantic landmarks (`header`, `nav`, `main`, `section`, `article`, `footer`), skip link, logical heading order.
- Visible vermilion `:focus-visible` rings on every control; the case-study drawer is a labelled modal (`role="dialog"`,
  `aria-modal`, focus moved to close, Tab trapped, Esc closes, focus restored, background scroll locked, `inert` when closed).
- Accordion buttons expose `aria-expanded`/`aria-controls`; the view toggle exposes `aria-pressed`; film grain, canvases and
  decorative SVG are `aria-hidden`.
- Form fields have labels, `aria-invalid`, `aria-describedby` error text and an `aria-live` status line.
- Contrast checked for both grounds: bone on obsidian ≈ 14:1, graphite on paper ≈ 15:1, vermilion on obsidian ≈ 4.6:1,
  darkened vermilion `#b8371c` on paper ≈ 5:1 (used for all accent text on paper).
- SEO: descriptive title/description, canonical, Open Graph + Twitter cards (`public/og-image.png`, 1200×630),
  Person JSON-LD, `robots.txt`, `sitemap.xml`, SVG favicon + PNG touch icon, styled `404.html`.

## 10. Credits & licences

- Fonts: Syne (Bonjour Monde), Instrument Serif (Instrument), DM Sans (Colophon Foundry), JetBrains Mono (JetBrains) —
  all SIL Open Font License, bundled via `@fontsource`.
- Three.js, React Three Fiber, drei — MIT. GSAP — standard "no charge" licence for the use made here. Lenis — MIT.
- Project data: public repositories of https://github.com/ThePrabhanshu-dev. Confirm the LinkedIn URL in
  `siteConfig.linkedin` before launch.

Designed and built by Prabhanshu Shukla with Freebuff. Set in Syne, Instrument Serif, DM Sans and JetBrains Mono.
Drawn with Three.js and GLSL. No trackers, no template.
