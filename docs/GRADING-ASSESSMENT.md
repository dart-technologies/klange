# KLÄNGE vs the judging rubric — honest assessment (final, r20k)

## Creative vision / originality / art direction — 30%
**Where we're strong.** The concept is not "AI makes art video": it's a biography told *through
the works themselves* — no actors, no stock, no talking heads. The organizing devices are
distinctive and disciplined: the museum grammar (wall, spotlight, placards) with **the artist's
name withheld until the tribute**; the direction-of-transformation thesis (Act I morphs INTO
stillness = his lived synesthesia; every later act morphs OUT of stillness = the posthumous
interpretation); his own color doctrine (yellow=trumpet) governing picture AND score; and the
bookends — surface-crackle opens and returns as the runout groove, a painting opens the film and
a record closes it. One grade arc (tungsten → neutral → winter grey → electric), one type system,
one vignette. This does not read as default model output.
**Risk.** A judge skimming at 1× might read Act IV's exhibits as a slideshow before the death
morph lands. Mitigation already in: every exhibited work either moves, drains, burns, or dies.

## Storytelling — 35% (the heaviest weight)
**Where we're strong.** A verifiable five-act biography with a real emotional spine: the trough
(2.5s of true digital silence at his death) sits at 69% of runtime; grief is *earned* (the school
closes → the evidence of the burned Compositions → exile → the last watercolour empties → the
shapes sink into the black) before the trumpet returns color. Ten VO lines, every one a checkable
fact; the war beat shows the actual surviving 1912 photograph of the destroyed Composition I.
Payoff lands twice: color floods back into Composition VII, and the film's last object — a
painted cell spinning as a record — resolves the title's promise (Klänge = *Sounds*): painting
become sound. Then his name, for the first time.
**Risk.** Sparse narration asks the viewer to trust images; the museum device rewards attention.
That is a festival strength and a scroll-feed risk — for THIS jury (art-direction-weighted), the
right trade.

## Technical capability — 20%
**Where we're strong.** Visual consistency by construction: every morph is a first/last-frame
generation seeded from the same public-domain scans, so chains are continuous *by design*, not
by luck. A written transition law of 17 codified rules (docs/lessons-polish.md) applied across
all ~40 seams over 20 review rounds; a MOTION-VERIFICATION HARNESS (scene-detection + luma
trajectories per seam window) is the shipping gate — the final master shows exactly THREE
scene-cut events in 180s, all sound-motivated, with structural silences bit-exact at −91.0 dB.
Where generation could not deliver precision, the compositor did: the 1933 "doors" are the
painting's own planes closing (bookmatched, deterministic), and the closing credits are printed
rings on a paper record label — portrait, label and type spinning in LOCKSTEP and parking
upright, because Kling provably cannot hold glyphs through motion (verified, then engineered
around). Audio is one continuous render (no chunk joints), mastered with a single measured
TP-governed linear gain — no limiter anywhere.
**Risk.** Pixel-peeping will find Kling artifacts (a hand, wet-paint physics). None survive at
watching speed; all hallucinations that read as objects (pen nib, metal prong, stray thread) were
forensically located and cut or cropped.

## Effective use of AI — 15%
**Where we're strong.** The pipeline is the meta-story: (1) **keyframe-truth FLF chaining** —
renders seeded start-AND-end from historical scans or from each other's frames, making Kling a
continuity system rather than a clip generator; (2) **a crew of AI agents** (editor, DP, composer,
historian, critic) running adversarial audits of the human-directed cut — the transition law and
sync table are their output; (3) **measured-sync compilation** — ffprobe-derived musical events
drive a deterministic Remotion timeline (the score is data, not vibes); (4) **multi-take
direction** with judgment frames per contested seam; (5) **the score drawing itself** — FFT of
the actual stem renders as drifting Kandinsky orbs; (6) full **session logs as provenance**
(`logs/fal-session.jsonl` — every generation with input SHAs and costs). Tools: fal (Kling v2.6 Pro + v3 Pro, nano-banana-2,
Stable Audio 3), ElevenLabs (VO + every SFX including the Op. 11 piano evocation), Remotion.
**Risk.** None material — this is documented in the summary and the repo.

## Net
Weighted posture: strongest on the 65% (storytelling + art direction) where the jury puts its
weight, with technical rigor as the floor and an AI-use story that is genuinely non-obvious:
generation where generation excels, deterministic composition where it fails, and the receipts
for both (67 logged generations with input hashes; a probe-verified sync table; a final
adversarial crew pass by review agents whose punch list was fixed and re-gated before ship).
Shipped: https://www.youtube.com/watch?v=Whzow7Tzt5Q — ~$69 of the $100 fal ceiling spent.
