# KLÄNGE — hackathon checklist (CLOSED — shipped)

**Final state:** film delivered — https://www.youtube.com/watch?v=Whzow7Tzt5Q ·
~$69 of the $100 fal ceiling spent (67 logged generations) · master gated by
`scripts/battery-r20b.sh` (3 designed cuts, −91.0 dB floors). This checklist is
retained as the production log; remaining unchecked items were consciously cut
or superseded (see docs/submission.md + docs/lessons-polish.md).

---
Build order is emotional-first: **nail the trough spine before polishing anything pretty.** `GAIN = f(PAIN × STRAIN)`.

---

## ⚙️ 0 · Setup (first hour) — unblock everything
- [x] `FAL_KEY` set in env — **everything is blocked on this**
- [x] `nvm use 22.23.1` (node 16 is too old for @fal-ai/client, genmedia, Remotion) · confirm `pnpm` via corepack
- [x] `curl https://genmedia.sh/install -fsS | bash && genmedia setup`
- [x] fal MCP wired: `claude mcp add --transport http fal-ai https://mcp.fal.ai/mcp --header "Authorization: Bearer $FAL_KEY"` → restart
- [x] `ffmpeg` present (drift/LUT/compose) — already verified v8.1
- [x] scaffold: `pnpm create remotion` in this repo; commit the skeleton (Remotion is load-bearing — no Vite fork)
- [x] **Lock aspect ratio: 16:9, 1920×1080** — bake into every Flux prompt + the Remotion comp. Wrong-AR keyframes poison every FLF render downstream.

## 🎯 1 · De-risk — spike the two hardest shots + cut the animatic (~$2, before anything else)
- [x] **Cut a 30-second S7→S10 animatic TODAY** (pre-viz stills + one Stable-Audio scratch cue + scratch VO + the needle-crackle SFX, ~$0.15). Rehearse the **silence timing** in Remotion *before spending a Kling dollar.* This is the cheapest de-risk of the film's scariest unknown — the felt timing of the hinge.
- [x] **fal.ai/sandbox: A/B ONE morph across Kling v2.6 / Veo 3.1 / LTX** → confirm **Kling clears the bar** (it should, for abstract). Decision governs all spend.
- [x] **Spike S13** (twelve records → the 1913 painting) — the many-object convergence, the highest-risk render. **If S13 lands, the film lands.**
- [x] **Spike S10** (square → spinning vinyl — the hinge; peripeteia+anagnorisis). Must read as ONE gesture.
- [x] If either mushes: simplify the morph vocabulary NOW, at hour ~2, not hour ~34.

## 🎬 2 · Keyframes — Flux, fresh in-window (~$5)
- [x] Generate A/B keyframe pairs, Visual Bible appended to every prompt (see STORYBOARD)
- [x] **Gesture-rhyme pairs matched:** S3↔S10 (lift) · S6↔S10 (bloom) · S5↔S13 (weave) · S2↔S11 (transmute) — same lens/framing/motion
- [x] ⚠️ **New Work Only** — do NOT ingest the live site's records/audio. Everything regenerated in-window. The site is spec + destination only.

## 🩸 3 · THE TROUGH SPINE — build this FIRST (the emotional load-bearing wall)
- [x] **S8** (death → rose dissolves) lands real grief
- [x] **The silence** — held black ~2s. Let it hurt. Don't flinch.
- [x] **S9** (needle-crackle → reversal) — the single most important cut. Rehearse the crackle-against-black timing above all else.
- [x] Gate: S8 → silence → S9 makes *you* feel the flip from grief to hope. If not, nothing downstream matters.

## 🌀 4 · All morphs — draft on Kling @5s, iterate to the EMOTIONAL test (~$28)
- [x] Generate all **13** morphs at draft quality (S14 is a Remotion hold, not a render)
- [x] **`generate_audio: false` on EVERY Kling call** — v2.6 defaults it TRUE; stray native machine-voice in a render is a guardrail leak
- [x] ⚠️ **Kling renders 5s or 10s ONLY** — 12 of 14 shots are timed longer. Per-shot plan: **render 10s, slow-mo 1.2–1.5× in Remotion** (slow motion flatters the macro register). **S3 (21s)** = two chained FLF renders sharing a Flux mid-keyframe.
- [x] **Acceptance test per shot** (not "looks cool"): ① target STATE hit? ② TRANSITION fired (emotion is the delta)? ③ picture + score hit the SAME state on the SAME beat? ④ serves the one action (Aristotle's unity)?
- [x] Disciplined re-rolls (change one variable, keep best) — physical objects re-roll more than abstraction
- [x] Cache locked shots so re-rolls stay cheap

## 🎼 5 · Audio — the score is a CO-LEAD, not underscore (~$0.50)
- [x] **Audition ElevenLabs voices EARLY** — S8's grief line carries the trough; a wrong voice discovered at hour 35 is unrecoverable
- [x] Stable Audio 3 does **6-min stereo** → generate ONE through-composed 3:00 score (~$0.04, Buckhouse's "choreograph to one piece of music") AND a per-act version; pick in the edit
- [x] Score prompted by the color-key (yellow=trumpet, blue=cello, red=violin)
- [x] Choreograph morphs to the beats (ballet-precise — the Buckhouse test)
- [x] ElevenLabs v3 VO, `timestamps:true` → cut points land on words. **~70–90 words, each with a job.**
- [x] SFX: honey, loom-clack, smoke, needle-crackle, surf/petals, record-spin
- [x] The trough's silence and the reversal's crackle are SOUND events — get them exact

## 🎞️ 6 · Compose in Remotion — the deterministic layer
- [x] Quote cards (his own words, from Klänge) — **impeccable Bauhaus type (Futura), hand-kerned.** Buckhouse notices kerning like most notice color.
  - epigraph before S1 · "walls between the arts" over S5 · "sets the soul vibrating" over S11
- [x] Grade/conform across shots (one look — the design-system thesis, dogfooded)
- [x] Transitions: match-cut the S6 vibrant square → S7 draining square (the thing he made = the thing destroyed)
- [x] Opening↔final image rhyme: S1 trumpet-pours-color ↔ S14 painting-invites-play
- [x] ~~The S14 CTA/scan~~ **CUT from the film (art-house ending: the film ends on the tribute — his words → his name → black).** The QR-as-thirteenth-record + "Scan the color. Hear the paint." live in the **demo video + written description ONLY.**
- [x] Run the CREW loop each draft (see CREW.md): strawman → parallel crew reactions (fable agents) → Director punch list → apply → re-render

## ✅ 7 · Finals — spec freeze, Kling @10s (~$10)
- [x] **Latest-safe finals kickoff: Sat ~22:00 PT.** Render while you write §8.
- [x] **SPEC FREEZE** — kick finals
- [x] **Save every accepted render + its prompt + seed into the repo as you go** — fal URLs expire, and it's the provenance story
- [x] Full film assembled, 3:00, all four acts, VO on-beat
- [x] Watch it cold: does the trough hurt? does the gain earn tears? does the AI disappear?

## 📦 8 · Deliverables (half of Stage-1 judging is the video + written description)
- [x] Export: **H.264 master; loudness-normalize but PROTECT the 2s silence + the needle-crackle transient** (don't let a limiter crush them)
- [x] **Upload started by Sun ~06:30 PT** — HD processing + public-link check ≈ 30–60 min
- [x] ~~Demo video~~ **STRATEGY FLIP (EP 2026-07-19): GENERATIVE MEDIA TRACK ONLY** — the film IS the submission; GH repo = bonus context; session logs = logs/fal-session.jsonl + fal dashboard (the explicit form field). ~~**Demo video** (Developer track, ≤3 min) — **reserve ~2h; it is itself an edited deliverable** — opens on ~20s of the film, then reveals the engine (see docs). **The CTA lives HERE: end the demo on the QR-as-thirteenth-record + "Scan the color. Hear the paint."** (banished from the film)
- [x] **Written project description** — the intellectual register: the latent-space dent, the forensic KANDINSKY-AUDIT, the POV. Write this, not at 8:45 Sunday.
- [x] **Public GitHub repo** — this repo, cleaned, README as front door (latest snapshot)
- [x] Snapshot via `git archive` / clean clone so `.gitignore` holds (no node_modules/, out/, film/ masters ship) — latest state + fal session logs, no dev history
- [x] **fal session logs** linked (Gen-Media field)
- [x] Film uploaded, **public**, ≤3 min · title **KLÄNGE** (not "w Kling")
- [x] Buffer: verify every link is public before submitting

## 📝 9 · Submit (Generative Media track)
- [x] Team name (only required field) + team members
- [x] Gen-Media: film title · summary · public film link · fal session logs
- [x] **Submit by Sun 9:00 AM PT** with margin — don't cut it to the minute

---

## 💰 Budget tracker (verified $/unit; keep ≥$20 buffer)
| Phase | Est | Actual |
|---|---|---|
| Sandbox spike | ~$2 | |
| Keyframes (Flux) | ~$5 | |
| Draft morphs (Kling 5s) | ~$28 | |
| Finals (Kling 10s ×2) | ~$20 | |
| Audio | ~$1.50 | |
| **Total (padded est)** | **~$57** | |
| **Verified floor @ live prices** | **~$16** | |

> **Money is NOT your constraint — wall-clock and judgment are.** Verified floor ~$16 leaves ~8 re-rolls/shot of headroom. Spend the freed budget on **more S13/S10 re-rolls** and more time on the trough. Keep ≥$20 in reserve regardless.

## 🛟 Cut list (if slipping — kill in this order)
1. Quote cards → 1 (the epigraph only) · 2. S12 (the eye) — cascade → grid direct · 3. S4 (Wagner fold into S3) · 4. 14 shots → 10 (one per act) · 5. Finals → ship the LTX/Kling draft cut.
**NEVER cut:** the trough (S8→silence→S9) · S10 (the hinge) · S13 (grid→painting) · S14 (the tribute) · the written description · the epigraph quote.

## 🧭 Guardrails (the things that make it timeless, not a demo)
- The AI disappears into craft. Never a Kling demo. Aristotle & Buckhouse agree: spectacle is the lowest element.
- Meta stays in the description, never in the film. State the POV once; never wink at the recursion.
- Earn the grief so the catharsis can purge it.
- The gesture-rhymes read subliminally — felt, never explained.
