# AI Agency Site — Implementation Plan

Stack: Next.js 14 (App Router), React Three Fiber + drei, GSAP + ScrollTrigger, Framer Motion, Lenis, Zustand, reactflow, Tailwind.

Principle: one persistent `<Canvas>`, one scroll-state source of truth, sections mount/unmount their 3D content via intersection observer. No section builds its own scroll system.

---

## 0. Folder Structure

```
/app
  /layout.tsx           — Canvas + Lenis provider live here, wrap children
  /page.tsx             — section order only, no logic
/components
  /scene
    GlobeScene.tsx       — your existing globe, refactored to read scrollStore
    NodeOrbit.tsx         — orbiting integration icons + light trails
    ControlRoomScene.tsx
    ServiceObjects.tsx
    GameScene.tsx         — reactflow canvas, dark-skinned
    CaseStudyCards.tsx
    PipelineSVG.tsx
    FooterGlobe.tsx
  /sections
    Hero.tsx
    Context.tsx
    Services.tsx
    Game.tsx
    CaseStudies.tsx
    Process.tsx
    Testimonials.tsx
    Footer.tsx
  /ui                    — Cult UI-derived primitives (buttons, cards, badges)
/lib
  scrollStore.ts          — Zustand: { progress, activeSection, lenis }
  useSectionInView.ts      — IO hook, toggles 3D mount per section
  gameStore.ts             — Zustand: node graph state, run state
/public
  /models                 — globe, node icons (glb)
  /lottie                 — mobile fallback animations
```

---

## 1. Foundation (build first, nothing else works without this)

- `Lenis` instance created once in `layout.tsx`, ties into `requestAnimationFrame`.
- `scrollStore.ts`: single Zustand store updated on every Lenis scroll tick with `progress` (0–1 global) and `activeSection` (string, from IO).
- GSAP `ScrollTrigger` registered with Lenis's scroller proxy (required — they don't sync by default).
- `<Canvas>` rendered once in layout, `eventSource` set to the scroll container, `frameloop="demand"` so it only renders when something's animating (perf-critical with this many 3D sections).
- Every 3D component subscribes to `scrollStore`, never to raw `window.scroll`.

**Done when:** scrolling the empty page smoothly drives a console-logged progress number with zero jank.

---

## 2. Hero (extend what exists)

- Existing globe + zoom kept as-is.
- Add `NodeOrbit.tsx`: 6–8 small glassy icon meshes (Slack, Gmail, Notion, Sheets, generic "AI agent" node) orbiting the globe at staggered radii/speeds.
- Each icon connects to globe surface with a `QuadraticBezierLine` (drei) — animate opacity/dash-offset on a loop so trails feel "alive," not static.
- Brand name stays minimal, no subhead copy — let the motion say "we connect everything."
- Zoom-through continues into Section 3 (camera doesn't reset, it's one continuous dolly).

---

## 3. Context / Control Room

- Camera finishes dolly into an abstract dark grid-floor scene (`ControlRoomScene.tsx`) — low-poly, fog, a few volumetric light shafts.
- One line of copy fades in via Framer Motion (`opacity + y`, staggered per word, no slide-in clichés).
- This section's only job: tonal reset after the hero's density. Keep geometry sparse.

---

## 4. Services — 3D Object Assembly

- GSAP ScrollTrigger `pin: true, scrub: true` per service.
- Each service = one abstract glassy object (icosahedron variants, not literal icons) that assembles from scattered fragments as user scrubs through that pin — fragments fly in and lock together (positions interpolated via scrub progress, not on-load).
- Camera does a slow orbit (drei `OrbitControls` disabled for user, driven programmatically by scrub value instead).
- 3 services max for v1. More = scroll fatigue.

---

## 5. THE GAME — Build-a-Workflow

Scope this as its own mini-build, test in isolation before wiring into the page.

**Library:** `reactflow`, fully re-skinned (dark canvas, glassy glowing nodes/edges, brand accent color on active connections) — don't hand-roll node dragging.

**Flow:**
1. Canvas loads with 4 pre-placed, unconnected nodes: `Trigger` → `AI Agent` → `Action` → `Output`.
2. User drags connections between them (reactflow handles this natively).
3. "Run" button appears once a full path exists.
4. On click: animated pulse travels edge-by-edge (`framer-motion` animating an SVG dot along the path, or reactflow's animated edge prop) with ~400ms delay per hop.
5. On completion: a visible payoff — a mocked Slack-style toast slides in ("New lead routed to CRM ✅") or the Hero's globe (if still in DOM/canvas) pulses once.
6. Reset button to replay.

**State:** `gameStore.ts` — nodes, edges, `isRunning`, `completedSteps`. Keep separate from `scrollStore`.

**Mobile:** reactflow works with touch but verify drag-to-connect UX on small screens early — this is the highest-risk section for mobile, budget time for a simplified single-path version if touch UX fails.

---

## 6. Case Studies — Horizontal Scroll

- GSAP `ScrollTrigger` with `horizontal: true` scrub, pinned container, cards translate on X as user scrolls Y.
- Cards: real client logos + one metric each (glassy Cult-UI-style card, subtle 3D tilt on cursor via Framer Motion `useMotionValue` + `rotateX/rotateY`).
- No carousel arrows — scroll-only, keeps it feeling native to the rest of the page.

---

## 7. Process — Pipeline Draw

- Drop 3D here deliberately — gives rhythm after two heavy 3D sections.
- SVG path representing the agency's process (Discover → Build → Automate → Scale), drawn via Framer Motion `pathLength` animation tied to scroll progress (`useScroll` + `useTransform`, not GSAP — keep this section's motion lightweight).

---

## 8. Testimonials

- Minimal motion: simple marquee (CSS transform loop) or stacked card-swap on scroll.
- Deliberately the calmest section — don't compete with Game/Case Studies for attention.

---

## 9. Footer — Bookend

- `FooterGlobe.tsx`: camera pulls back out to space, mirroring the Hero's zoom-in (literally reuse Hero's globe asset/material, different camera path).
- Contact info, socials. No CTA copy pressure — single clear action only (e.g. "Start a project" link).

---

## 10. Mobile Strategy

- Decide per-section: 3D sections under ~600px viewport swap to pre-rendered Lottie/video loop instead of live R3F (test this in week 1, not at the end — it changes how you structure each scene component).
- Game: simplified single-path version on touch if full drag-connect UX fails testing.
- Horizontal scroll (case studies) becomes vertical stack on mobile.

---

## 11. Performance Checklist

- `frameloop="demand"` on Canvas, manually `invalidate()` on scroll tick.
- Lazy-mount each 3D scene component only when its section is in/near viewport (IO hook).
- Reuse one `<Canvas>` — never nest multiple canvases per section.
- Compress all `.glb` models (Draco), texture atlas where possible.
- Lighthouse + frame-time audit after every major section is wired in, not just at the end.

---

## 12. Build Order

1. Foundation: Lenis + scrollStore + ScrollTrigger sync
2. Hero polish: NodeOrbit + trails
3. Context scene
4. Services object-assembly
5. **Game (standalone build + test, then integrate)**
6. Case studies horizontal scroll
7. Process SVG draw
8. Testimonials + Footer bookend
9. Mobile fallback pass per section
10. Full perf audit

---

## Open Decisions Before Coding Starts

- Final 3–4 services to feature (drives Section 4 object count)
- Brand accent color (used in node trails, edge highlights, active states)
- Whether Game's "Output" payoff is a Slack toast, email preview, or something else specific to your case studies
