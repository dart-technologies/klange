# Transition & Sync Law — distilled from EP watch notes (r7→r9)

Every note EP flagged reduces to one of these classes. **Apply to every seam in Acts 3–5
BEFORE assembly — do not wait for the note.**

1. **No velocity steps.** Any speed change inside a shot is a C1 curve (slope-matched
   time-remap), never a rate jump between two slots of the same source. *(0:22)*
2. **Keyframe-truth at joins.** Chained FLF clips meet true-end → true-start. Kling END
   frames drift from their keyframe; START frames don't — so every clip-to-clip join gets
   a ≥0.5s overlap dissolve to absorb end-drift. *(0:34, 0:35)*
3. **Freeze before settling.** Morph → exhibit is always: arrive at true final frame →
   FREEZE (paint dries) → static-to-static dissolve to the scan. Never dissolve a moving
   layer against a still. *(0:44)*
4. **Nothing pops.** Every entering layer — image, title, label — fades ≥0.4s. A hard cut
   is allowed only when motivated by a sound accent ON the cut frame (beat-grid aligned).
   *(0:46, bell fade-in)*
5. **No motion against a frozen layer mid-dissolve.** Ken Burns push ≤1 during any blend
   window. *(0:44 shimmer)*
6. **VO lives in troughs, never on climbs.** The duck only ever fires in quiet zones;
   crescendos run unducked. *(the "at thirty" collision)*
7. **Underlap every blend.** The outgoing layer's `to` must cover the incoming layer's
   entire xfIn window — extend it and let it freeze if its source exhausts — or the blend
   tail mixes against black (a visible dip). *(residual 0:35)*

8. **THE WAKE (crawl–walk–run).** Every clip that begins from a still wakes through the
   standardized curve: 0.12× crawl → C1 cubic ramp → full rate over ~2s (short slots ~0.9s).
   Static→animation is never instant. Composable with glide (wake → cruise → settle) so a
   shot can be born from stillness and die back into it. *(the r16 systemic fix)*

9. **BAKE LONG FROZEN TAILS.** A Freeze-held clip tail >1s can black out mid-hold
   (observed at S8 local ~154 despite constant freeze math — framework quirk). Any frozen
   tail that must survive a dissolve gets EXTRACTED as a still and shipped as an exhibit.
   The motion harness (scdet + per-frame YAVG) catches this class; stills do not.

10. **THE HARNESS IS THE GATE.** No master ships without scripts/verify-motion.sh over
   every seam window + contact sheets on anything touched. Prompts cannot override
   geometry (mismatched FLF keyframes imply scale); renders lie at judged timestamps
   (sample the WHOLE clip); luma trajectories, not frames, tell the truth.

11. **KLING NEVER OWNS TYPE, PERIOD.** The model has no glyph persistence: it re-paints
   text every frame and only converges on the FLF anchor frames — pseudo-glyphs at speed,
   corrupted pseudo-WORDS even at near-rest ("SYNETHICANA 2326"), on-object and screen-space
   alike (verified across 2 credited takes × every rotation phase before spending a 3rd).
   ALL type is Remotion: static type overlays; type that must MOVE with a generated object
   rides a deterministic carousel (animated textPath startOffset, blur+dim ∝ ω, parking at
   the baked rest still's registration). Seed the generation with a TEXT-FREE object.
   *(LABELSPIN2/3 garbles → LABELSPIN-a + the r20c carousel ring)*

12. **ONE OBJECT, ONE INSTANCE.** Never dissolve two takes/versions of the SAME object
   (two records, two brushes, two band-sets) — the audience reads doubled anatomy instantly.
   Replace the blend with a sound-motivated hard cut (L4) or hand the whole transition to
   one layer. *(EP 2:38 inner+outer bands = S10V blended under the credited disc)*

13. **OVERLAYS THAT VACATE REVEAL WHAT THEY COVERED.** When a covering layer's motion
   changes (doors that used to fly in now slide aside), audit everything underneath its
   OLD footprint — captions, labels, seams — at every frame of the new motion. *(the
   half-sliced "Development in Brown" caption under the rebuilt doors → labelOut)*

14. **GATE AT FULL RESOLUTION.** 470px contact sheets hid a 12px doubled brush shaft
   through TWO "clean" gates (r18 v5/v6). Sheets find MOTION classes; anatomy, duplication,
   and object-count classes are judged only on native-res frame extracts. *(EP r20d)*

15. **REPAIRED KEYFRAMES ARE SUSPECTS.** A nano-banana repair can INTRODUCE anatomy: the
   r16 S3M2 repair painted a SECOND crossed brush into the end keyframe, and every roll
   toward it faithfully grew the ghost — the defect was in the DESTINATION, not the motion.
   After any keyframe edit: full-res read, count the objects, THEN seed. *(EP-diagnosed)*

16. **COMPOSE STRIPS, NEVER SLIDE COPIES.** To animate part of an image deterministically,
   rebuild the frame from exclusive strips over a backdrop — every source pixel on screen
   exactly once. A copy sliding over its intact original reveals duplicated content at its
   trailing edge and instantly reads as a foreign panel laid on top. *(the doors, r20d)*

17. **RENDER-HARDEN VIDEO LAYERS.** Browser `<Video>` seeks stall nondeterministically
   near a source's EOF (delayRender timeout in seek-to-frame.js — killed two chunk-B
   renders at the same frame). For render-critical video: OffthreadVideo (server-side
   FFmpeg extraction, no browser seeking) · feed the COMP's resolution (a 4K source in a
   1080p comp is pure decode burden) · unmount the layer the moment another fully covers
   it (every mounted frame is a seek, even invisible ones). *(the r20d compile failures)*

Sync doctrine: picture, score, SFX, and VO hit the SAME state on the SAME frame —
attack=ignition · accent=strike · clap=settle · collapse=composing · silence=death.
