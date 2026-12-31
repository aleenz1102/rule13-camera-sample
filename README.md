# Camera sample (camera kit v2) — not an episode, not for upload

Purpose: prove the rebuilt camera system before Case 03 and Case 04 are re-rendered.
The owner rejected the first camera pass ("frames fighting each other doing a break dancing").
This sample uses the engine camera kit (`src/core/camera.js`, also copied to
`D:\opencode\skills\in-this-town\example\src\core\camera.js`) in 13 shots over ~35 s:

| Shot | Move | What it proves |
|---|---|---|
| S01 | Crane down + dolly in (wide, fov 46) | 3D opening move, subject stays readable, no half-cropped head |
| S02 | Doorway push-in (through the door frame) | Through-object push that passes between posts, never clips |
| S03 | Orbit reveal (38° arc) around Wren, warm key / cool rim | Arc around a subject with parallax; no alternating side bias |
| S04 | High angle push-in | Vulnerability angle, camera above eye line but below ceiling |
| S05 | Lateral tracking shot (Mum walking, slight arc) | Camera follows a moving subject, steady speed |
| S06 | Macro note -> town pullback (through the door frame) | True prop close-up then reveal of the room/people |
| S07 | True prop macro (yellow Rule 13 note, fov 30) | Tight only when the prop fills the frame |
| S08 | Orbit reveal at the night gate (34° arc, fov 43) | Night lighting + angle change on a group |
| S09 | Low-angle push-in on Mum / Wren | Low angle for authority / threat, warm key + cool rim |
| S10 | Push past a foreground brick pillar to the brass hatch | Through-object push with foreground parallax, no clipping |
| S11 | High-angle reaction snap on Wren + eye-lead | Eyes lead the head toward the hatch on "Ping"; short action cut |
| S12 | Eye-level push-in on Wren | Reaction beat, calm framing, slow push |
| S13 | Crane up + back (wide, fov 46) | Wide ending move, pull back to the lit gatehouse |

Framing rules enforced by the kit (and printed by `capture.mjs check`):
people shots fov 34–42 (wides 42–50), min distance 1.15 m from the focus point, every shot moves,
speed <= 2.6 m/s, arc <= 55° and <= 20°/s, subject's face inside the 9:16 safe window clear of the
caption band (y = 1530). True prop macros are flagged `macro` and may use fov 26–46 and closer distances.

Plans are built with polar helpers around the subject: `CAM.push`, `CAM.pull`, `CAM.through`,
`CAM.orbit`, `CAM.crane`, `CAM.craneUp`, `CAM.track`, `CAM.pullback`; `CAM.pose` for explicit poses.
Each plan is ONE eased path. There is no `camSign`, no alternating lateral kick and no travel multiplier.

Voice: local Kokoro `am_liam` x1.335 -> `voice_boy_next.py` (pitch 1.40), timings by local whisper.cpp turbo.
Audio for this sample: `data/mix.wav` is the narration at 44.1 kHz only (no music/SFX) — this is a camera proof.

Status: CHECK / FRAMES pending. Do not publish.
