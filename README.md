# Exztra

**Live: <https://exztra.vercel.app>** — append `?demo=1` for the 2:40 stage cut (<https://exztra.vercel.app/?demo=1>).

A voice-first AI business operating system for **Meridian Precision Engineering**, built as a single-screen interactive demo. One screen, no routes, no backend, no network calls — every answer is pre-scripted, every number reconciles.

## Run the demo (2 lines)

```bash
npm install
npm run dev
```

Open the printed URL, press **Start**, then use the mic, type, or the **Quick actions** rail. `npm run build && npm run preview` serves the production build on port 4173.

> Add `?demo=1` to the URL to shorten the 5-second sign-off linger to 2.5 seconds for a 2–3 minute stage run.

## 2:40 demo script

| Time | Say / click | What happens |
| --- | --- | --- |
| 0:00 | **Start** | Sphere wakes, greeting is spoken and typed |
| 0:20 | *This month's summary* | Finance workspace: KPIs, 6-month trend, ageing chart, invoice table, sign-off |
| 0:55 | *Why did profit drop?* | Four agent spheres work in parallel, then a consolidated ₹33 L bridge |
| 1:45 | *Chase overdue invoices* | 7 overdue invoices + drafted follow-up → **Approve** |
| 2:25 | *Show all agents* | 18-agent roster, live statuses, click any cell |
| 2:40 | — | Closing line: *Exztra. Your enterprise, one command away.* |

Every one of the 18 agents is reachable by name or topic. Press **Esc** to go back, **Space** to push-to-talk when no field is focused.

## What is real and what is scripted

- **Real:** all rendering, charts, sorting, hover tooltips, typing, approvals, activity log, keyboard handling, and the speech synthesis / recognition plumbing.
- **Scripted:** every spoken line and every number. All figures reconcile with the November 2026 P&L: revenue ₹4.82 Cr, cost ₹4.24 Cr, profit ₹58.0 L, ₹1.46 Cr overdue across 7 invoices, ₹52 L revenue gap (₹38 L Line 2 + ₹14 L milestone).
- **No network calls** after the bundle loads. Inter is bundled locally via `@fontsource/inter`; no Google Fonts, no API keys, no analytics.

## Voice

- **Text to speech** uses `window.speechSynthesis` with a male English voice preference (`Microsoft Ravi` → `Microsoft Guy` → `Google UK English Male` → `Microsoft David` → `Daniel` → any male `en-*`), pitch 0.6, rate 1.2. Long lines are chunked, kept alive in Chrome, and guarded by a watchdog so a stuck utterance can never freeze a flow.
- **Speech recognition** uses the Web Speech API (`en-IN`, falling back to the browser default). Click the mic to start/stop; it auto-stops after 8 seconds of silence. Denied permission or an unsupported browser shows an inline message — typing and Quick actions always work.
- Voice output can be muted in **Voice settings**; the sphere keeps animating.

## Deploy

The build is a static `dist/` folder. `vite.config.ts` uses `base: './'`, so it works from any path.

**Vercel (the live deployment):**

```bash
npx vercel --prod
```

Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`. `vercel.json` pins `Cache-Control: public, max-age=31536000, immutable` on `/assets/*`, so repeat visits only revalidate the HTML.

**Netlify Drop (no account needed to preview):** run `npm run build`, then drag `dist/` onto <https://app.netlify.com/drop>.

**GitHub Pages / any static host:** publish `dist/`. No redirects or server config required.

### Performance notes

- The stylesheet is inlined into `index.html` by `scripts/inline-css.mjs` after `vite build`, so the first paint needs one request instead of two.
- Inter is imported from `@fontsource/inter/latin-*` (300/400/500/600) — latin subset only, ~95 kB of woff2.
- `framer-motion` runs through `LazyMotion` + `domAnimation` (`m` components), which keeps ~13 kB gzip of drag/layout features out of the bundle.
- First visit: 4 requests total (HTML, JS, 3 font files). Repeat visits: HTML revalidation only.


## Structure

```
src/
  data/
    company.ts      Meridian facts, invoices, schedule, approval draft
    series.ts       every chart series — all sums reconcile to headline numbers
    agents.ts       18 agents: copy, KPIs, charts, tables, triggers
    scripts.ts      greeting, quick actions, multi-agent and approval scripts
  hooks/
    useVoice.ts       chunked TTS, voice picking, keep-alive, watchdog
    useRecognition.ts ASR state machine, 8s silence stop, error recovery
    useTypewriter.ts  transcript typing + KPI count-up
    useLinger.ts      pausable sign-off countdown
  components/
    VoiceSphere.tsx   72 bars, one rAF loop, four states, per-agent accent
    Chart.tsx         hand-built SVG line / bar / grouped / waterfall
    ReportPanel.tsx   report layout with staggered reveal
    AgentWorkspace.tsx / MultiAgentFlow.tsx / ApprovalFlow.tsx
    AgentsGrid.tsx / ActivityDrawer.tsx / Sidebar.tsx / Orchestrator.tsx
  lib/
    match.ts        forgiving keyword routing (synonyms included)
    narrate.ts      speech + muted fallback pacing
    session.ts      cancels stale async flows on navigation
```

### Add an agent

Append one object to `AGENTS` in `src/data/agents.ts`. It appears in the roster, the activity grid, and the keyword router automatically. No other file needs to change.

## Design notes

- Gradient `#FFFFFF → #FBEFF1 → #F3ECF8`, accent `#E11D48` / `#BE123C`, ink `#0B0B10` / `#5B5B6B`, violet `#6D28D9` only as a small accent.
- No cards, fills or boxes: whitespace, 1px hairlines (`rgba(0,0,0,0.10)`), and 20–30% frosted blur.
- Inter throughout, 8px spacing scale, 1.5px Lucide icons, tabular numerals.
- Every panel enters at opacity 0 → 1, scale 0.94 → 1, y 12 → 0 over 450 ms; exits in 350 ms.
- Charts always carry a title, period, labelled axes with units, hairline gridlines, a legend for multi-series, target lines, and hover values.
- `prefers-reduced-motion` is respected.

## Browser support

Chrome, Edge and Safari (current). Voice input needs a Chromium browser and microphone permission; everything else works without it. Tested at 1440×900 and 900×650.
