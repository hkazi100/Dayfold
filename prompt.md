# DAYFOLD — Website Build Prompt
> Version 0.1 | Drop into Cursor / Claude / Windsurf as project context.

---

## PROJECT IDENTITY

**Brand:** DAYFOLD  
**Tagline:** "We fold time into agents."  
**What it is:** AI automation agency. Builds agentic workflow systems on n8n, Make.com, custom AI orchestration for agencies and service businesses.  
**Aesthetic:** Full black. Terminal/cyber. No gradients except subtle green glows. Feels like a war room, not a SaaS landing page.

---

## STACK

```
Framework:     Next.js 14 (App Router)
Styling:       Tailwind CSS
Animation:     Framer Motion
3D:            Three.js / React Three Fiber (globe — already built)
Drag-drop:     @xyflow/react (React Flow)
UI primitives: Cult UI + React Bits
Fonts:         GeistMono (mono), Space Grotesk (sans)
Deployment:    Vercel
Booking:       Cal.com embed
Analytics:     Vercel Analytics
```

---

## DESIGN TOKENS

```css
--black:          #000000;
--surface:        #080808;
--surface-2:      #0f0f0f;
--border:         #1a1a1a;
--fold:           #00ff87;   /* primary accent — terminal green */
--fold-dim:       #00ff8730;
--fold-2:         #00cfff;   /* secondary — cyan */
--text-primary:   #f0f0f0;
--text-secondary: #666666;
--text-dim:       #333333;
--mono:           "GeistMono", monospace;
--sans:           "Space Grotesk", sans-serif;
```

**Rules:**
- Background is always `#000` or `#080808`. Never lighter.
- Borders are `#1a1a1a` at rest, `#00ff87` on hover/active.
- No box shadows. Glow only via `box-shadow: 0 0 20px #00ff8720`.
- All body text in `--text-secondary`. Headlines in `--text-primary`.
- Accent `--fold` used sparingly — labels, CTAs, active states, live counters.
- Noise grain overlay on entire site at `opacity: 0.035`.
- Custom cursor replaces default (crosshair dot + lagging ring).

**Scroll animation rule (apply everywhere):**
```tsx
initial={{ opacity: 0, y: 40 }}
whileInView={{ opacity: 1, y: 0 }}
viewport={{ once: true, margin: "-10%" }}
transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
```
Ease `[0.16, 1, 0.3, 1]` is Expo Out. Use it on every entrance. No section starts visible.

---

## FILE STRUCTURE

```
app/
  layout.tsx           ← fonts, cursor, noise bg, scroll progress
  page.tsx             ← section compositor (home)
  globals.css          ← tokens, scrollbar, selection
  simulate/
    page.tsx           ← full-screen simulation tool

components/
  nav/Nav.tsx
  hero/
    Hero.tsx
    TaglineTypewriter.tsx
  time-bleeder/TimeBleeder.tsx
  simulation/
    SimulationSection.tsx
    WorkflowCanvas.tsx
    RunAnimation.tsx
    TimeRecoveryOutput.tsx
  services/Services.tsx
  proof/
    ProofWall.tsx
    MetricCard.tsx
  game/SpeedGame.tsx
  terminal/TerminalFeed.tsx
  diagnostic/OpsAuditQuiz.tsx
  cta/BookingCTA.tsx
  footer/Footer.tsx
  ui/
    CustomCursor.tsx
    NoiseBg.tsx
    ScrollProgress.tsx

lib/
  simulation-nodes.ts  ← node templates + TRM math
  time-math.ts

hooks/
  useCountUp.ts
  useScrollSection.ts
```

---

## PAGE SECTIONS — BUILD ORDER

### 1. `layout.tsx`
- Load GeistMono + Space Grotesk
- Mount `<CustomCursor />`, `<NoiseBg />`, `<ScrollProgress />`
- Metadata: title = "DAYFOLD — We fold time into agents"
- `cursor: none` on body

---

### 2. `Nav.tsx`
- Fixed top. `backdrop-blur-sm bg-black/80`.
- Left: `DAYFOLD` in GeistMono, `--fold` color, `text-sm tracking-widest`
- Right: `SIMULATE` link → `/simulate` | `BOOK AUDIT` → cal.com
- On scroll past 80px: thin `border-b border-[#0f0f0f]` appears
- No hamburger menu on mobile. Stack links inline, smaller.

---

### 3. `Hero.tsx` — **Hook #1**
Already have: 3D globe + brand name + smooth zoom entrance.

**Add to existing:**
- Stagger entrance: eyebrow label → H1 → `TaglineTypewriter` → CTA buttons
- H1: `"We fold time / into agents."` — `text-8xl font-bold leading-[0.95]`
- `TaglineTypewriter`: cycles 3 lines at 28ms/char:
  - `"Your ops team runs 340 manual tasks this week."`
  - `"Your competitors already have agents for that."`
  - `"We build the system. You recover the time."`
- CTAs: `[RUN SIMULATION →]` (green fill) + `[SEE SERVICES]` (ghost border)
- Globe sits behind text, `opacity-60`, `pointer-events-none`
- `SCROLL ↓` bouncing indicator at bottom

---

### 4. `TimeBleeder.tsx` — **Hook #2**

Full-width dark section. One job: make the cost of inaction visceral.

**Logic:**
- Counter starts at `0` when section enters viewport (`useInView`)
- Increments by `341` hours/second (global agency market estimate)
- Display: `Math.floor(hours).toLocaleString()` — large tabular-nums mono font
- Label beneath: `"AGENCY HOURS WASTED ON MANUAL OPS SINCE YOU OPENED THIS PAGE"`
- Below counter: `"Your competitors are automating this. / Your team is still doing it by hand."`
- Font size: `text-[10rem]` on desktop, `text-7xl` mobile. Color: `--fold`.

---

### 5. `SimulationSection.tsx` + `/simulate` — **Hook #3**

**Homepage section (`SimulationSection.tsx`):**
- Left col: headline + description + `[OPEN SIMULATION →]` CTA linking to `/simulate`
- Right col: animated node preview (4 nodes lighting up in sequence with `borderColor` keyframe animation)
- This is the teaser. The real tool lives at `/simulate`.

**Full simulation page (`/simulate/page.tsx`):**

Four stages: `build → manual-run → agent-run → result`

**Stage 1 — BUILD:**
- React Flow canvas, black bg, `#0f0f0f` grid dots
- Left sidebar: draggable node cards from `AGENCY_NODES`:
  ```
  New Lead (15 min), Qualify (20 min), Send Proposal (45 min),
  Follow Up (10 min), Client Onboarding (90 min), Send Invoice (20 min),
  Monthly Report (120 min), Schedule Meeting (12 min)
  ```
- User drags nodes onto canvas, connects them
- Bottom: `"How many times/week do you run this?"` — number input
- `[RUN MANUAL →]` button to proceed

**Stage 2 — MANUAL RUN:**
- Nodes light up one by one, `1 node per 1.5s`
- Timer counts up in top-right: `"Manual time: X.Xs"`
- Each node pulses yellow/white when active
- Auto-advances to Stage 3 when complete

**Stage 3 — AGENT RUN:**
- Same nodes. All fire simultaneously in `0.6s`
- Particle trails connect nodes (animated SVG paths)
- Timer: `"Agent time: 0.6s"`
- Label: `"AGENT RUNNING — ALL WORKFLOWS PARALLEL"`

**Stage 4 — RESULT:**
- Two stat blocks: YOU `Xs` | AGENT `0.6s`
- Time Recovery Report:
  ```
  Hours recovered/month: X
  Hours recovered/year:  X
  Dollar value (@$65/hr): $X
  ```
- `[BOOK YOUR BUILD CALL →]` → Cal.com
- `[SHARE YOUR SIMULATION]` → copies shareable URL with params
- Webhook fire on completion: `POST /api/sim-complete` with `{ nodes, timesPerWeek, recoveredHours }`

**`lib/simulation-nodes.ts` math:**
```ts
const manualHoursPerMonth = (totalMinPerRun / 60) * timesPerWeek * 4.33;
const recoveredPerMonth = manualHoursPerMonth - 0.02;
const dollarValue = recoveredPerMonth * 12 * 65;
```

---

### 6. `Services.tsx`

4-column grid (stacks to 2-col mobile). Each card = terminal window aesthetic.

| # | Name | Price | Timeline |
|---|---|---|---|
| 01 | AUDIT | $1,500–$3,000 | 5–7 days |
| 02 | BUILD | $8,000–$25,000 | 3–8 weeks |
| 03 | MANAGE | $2,500–$5,000/mo | Retainer |
| 04 | SCALE | $6,000–$12,000/mo | Strategic |

Each card:
- `border border-[#0f0f0f]` → `hover:border-[#1a1a1a]`
- Code number `01` in `text-[#222] font-mono`
- Name in `--fold`, xs, tracking-widest
- Tagline in `text-2xl font-bold`
- 4 bullet deliverables in `text-[#444] text-xs font-mono`
- Stagger entrance: `delay: index * 0.1`

---

### 7. `ProofWall.tsx`

Horizontal scroll container. 3–4 metric cards.

Each `MetricCard`:
- Client type (no names yet — use: "Performance Marketing Agency", "Brand Studio", "SEO Firm")
- One big number: `"114 hrs/mo"`, `"$47,200/yr saved"`, `"6.2x faster onboarding"`
- One line of context: `"Proposal → send automated. 45 min → 0."`
- `border border-[#0f0f0f]` card, `min-w-[300px]`

Horizontal scroll: `overflow-x-auto` + `flex gap-4` + hide scrollbar with CSS.

---

### 8. `SpeedGame.tsx` — **Hook #4**

**Concept:** You vs. the agent. User clicks through 6 tasks manually with a running timer, then watches agent replay in 0.8s.

Phases: `intro → playing → agent → result`

**Playing phase:**
- One task card at a time, full-width button
- Timer ticking in `--fold` mono font
- Tasks: `"Copy lead to CRM"`, `"Send welcome email"`, `"Create onboarding folder"`, `"Schedule kickoff"`, `"Send proposal PDF"`, `"Log time in spreadsheet"`
- Click = complete, next task appears with `x/20` slide animation

**Result phase:**
- Side-by-side: `YOU: Xs` | `AGENT: 0.8s`
- `"The agent is {Nx} faster — every single time."`
- CTA: `[BUILD YOUR REAL WORKFLOW →]` → `/simulate`

---

### 9. `TerminalFeed.tsx` — **Hook #5**

Terminal window that types out live ops logs on scroll entry.

- Mac window chrome (red/yellow/green dots)
- Title bar: `"dayfold-agent — bash"`
- 18 log lines, typed at `180ms` intervals
- `[DAYFOLD]` lines in `--fold`. `[AGENT]` lines in `--text-dim`.
- Blinking `█` cursor at current position
- Sample lines:
  ```
  [DAYFOLD] → Lead captured from Typeform
  [AGENT]   → Qualifying against ICP matrix... MATCH
  [AGENT]   → Proposal generated — 1.2s
  [AGENT]   → Email sent to prospect@agency.com
  [DAYFOLD] → Invoice #1042 — $8,500 — sent via Stripe
  [AGENT]   → Monthly report compiled — 47 pages — 3.1s
  [DAYFOLD] → 6.2 hours recovered this cycle.
  ```

---

### 10. `OpsAuditQuiz.tsx` — **Hook #6**

5-question diagnostic. Ends with a score and CTA.

Questions (one at a time, slide transition):
1. Hours/week on manual data entry: `<2` / `2–5` / `5–10` / `10+`
2. Client onboarding consistency: `Documented` / `Mostly` / `Varies` / `Ad hoc`
3. Proposal/follow-up process: `Automated` / `Templates` / `Mostly manual` / `100% manual`
4. Tools used daily: `1–3` / `4–6` / `7–10` / `10+`
5. What happens when a lead comes in: `Agent responds` / `Within 1hr` / `End of day` / `Whenever someone checks`

Each answer has a score (0–60). Sum = final score.

Result tiers:
- `0–49` → `OPTIMIZED` (green) — "You're ahead. Let's go deeper."
- `50–99` → `MEDIUM LEAK` (yellow) — "20–40 hrs/month bleeding out."
- `100+` → `CRITICAL LEAK` (red) — "Your ops are hemorrhaging time daily."

CTA: `[BOOK FREE AUDIT CALL →]` → cal.com

---

### 11. `BookingCTA.tsx`

Full-width final section.

- Eyebrow: `READY TO FOLD TIME`
- H2: `"Book an Audit. / See what collapses."` — `text-8xl`
- Sub: `"30 minutes. No pitch. We map your ops and show you exactly what an agent can eliminate."`
- CTA: `[BOOK FREE AUDIT CALL →]` — green fill, black text, `py-6 px-12`
- Beneath: `font-mono text-[#222] tracking-widest` — `"AUDIT → BUILD → MANAGE → SCALE"`

---

### 12. `Footer.tsx`

Minimal. One line.

```
DAYFOLD © 2025          WE FOLD TIME INTO AGENTS          [LinkedIn]  [cal.com/dayfold]
```

`border-t border-[#0f0f0f]`, `py-8`, all mono, `text-[#222]`.

---

## UI COMPONENTS

### `CustomCursor.tsx`
- Inner dot: `w-1 h-1 bg-[#00ff87]` — follows mouse instantly via `useMotionValue`
- Outer ring: `w-8 h-8 border border-[#00ff87]/40 rounded-full` — follows with spring `{ stiffness: 300, damping: 28 }`
- On hoverable elements: outer ring scales to `w-12 h-12`, fills `--fold-dim`
- `body { cursor: none }`

### `NoiseBg.tsx`
- `position: fixed`, `inset: 0`, `z-index: 0`, `pointer-events: none`
- SVG fractalNoise filter tile at `opacity: 0.035`
- Makes solid black feel textured and premium

### `ScrollProgress.tsx`
- `position: fixed`, `top: 0`, `left: 0`, `height: 1px`, `z-index: 9999`
- Width driven by `useScroll` → `scaleX` transform
- Color: `--fold`

---

## DEPENDENCIES

```bash
npm install framer-motion @xyflow/react geist sonner
```

---

## ENV VARS

```
NEXT_PUBLIC_CAL_LINK=https://cal.com/dayfold/audit
NEXT_PUBLIC_SIM_WEBHOOK=/api/sim-complete
```

---

## BUILD PRIORITY ORDER

```
1. layout.tsx + globals.css + NoiseBg + CustomCursor + ScrollProgress
2. Nav
3. Hero (wire into existing globe)
4. TimeBleeder
5. /simulate full page (WorkflowCanvas + RunAnimation + TimeRecoveryOutput)
6. SimulationSection (homepage teaser → links to /simulate)
7. Services
8. SpeedGame
9. TerminalFeed
10. OpsAuditQuiz
11. ProofWall
12. BookingCTA + Footer
13. /api/sim-complete webhook
14. Mobile pass (all sections)
15. Performance pass (Framer Motion will-change, lazy load Three.js)
```

---

## WHAT NOT TO DO

- No gradients (except `#00ff87` glow via box-shadow)
- No white backgrounds anywhere
- No animations that loop without user trigger (except `TimeBleeder` counter and cursor)
- No stock icons — use mono text symbols (`→`, `↩`, `█`, `▶`)
- No marketing copy that explains what AI is — assume the reader already knows
- No card shadows — use borders only
- Never show all sections at once — every section earns its entrance via scroll
