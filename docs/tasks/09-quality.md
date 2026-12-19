# 09 | Test, tune and rehearse

**Problem.** One curated photo can hide missed detections, awkward corrections and hard-coded plans. Test the vision step and the transfer separately. The targets below are proposed engineering goals. No live accuracy or user validation is claimed.

## Repeatable automated checks

- Implement a small unit-test helper using only the known fixture path names. Load fixtures/study.json and fixtures/cases.json, clone the base object per test and apply the supplied leaf patches. Never process arbitrary paths supplied by end users. Assert every result in order and check aggregate counts, first reason and optional deltas. Run these 14 vectors with the real planner. All must pass. Test frozen inputs for mutation, tolerance at 0.1 cm steps, malformed references and empty selections.
- Mock the scan adapter. Verify normalization of a non-square rectangle, no photo persistence, 429, malformed responses, timeout, manual recovery and two simultaneous retakes. Ensure a model-proposed size or price cannot appear as a confirmed measurement.
- Exercise “review → edit category → save → search → copy → adjust → save two variants → reload”. Change room facts and confirm only the edited preview changes. Use a fresh browser context for empty state and a denied-storage stub for session-only mode. No API key should be required for this suite.

## Tune OpenAI without training a new model

Start with three consented photos immediately if available. For a meaningful follow-up, collect 12 original images across clean desks, clutter, partial occlusion, dim scenes, empty scenes and multiple similar chairs. Include both portrait and landscape. Label the visible target instances before scanning. Keep eight development photos and four untouched holdouts from different room views. Record prompt revision, model ID, output settings, resize size, response time, correction count and outcomes. Avoid personal images in source control. Never recycle the same holdouts to tune decisions.

Match each predicted desk, chair and lamp to at most one same-class labeled object. Use human identity matching or box overlap of at least 0.5 when both are labeled. Count duplicate predictions as false positives, omissions as false negatives and wrong categories as both. Report per-category counts, micro-precision TP/(TP+FP), micro-recall TP/(TP+FN), manual corrections per image, median latency and timeouts. Report undefined denominators as N/A. Track optional marker quality separately so missing markers do not erase correct labels.

Adjust one variable at a time. If ceiling lights become lamps, tighten task-lamp language. If chairs disappear in wide shots, test a closer crop or larger safe resize. If markers drift, test orientation and coordinate conversion before changing the prompt. If near-identical chairs merge, remove auto-merging. Compare successful confirmations and corrections required before spending time on another model. Suggested targets are 90% precision, 80% recall on supported classes, and manual recovery within 8 seconds. With a tiny set, report counts and failures alongside percentages. Never use these targets as marketing claims.

## User test and demo

Ask two peers who have moved on a budget to use the demo without coaching. Ask which objects they would leave behind, what is unresolved, and whether anything has actually been purchased. If they assume a dashed item is supplied or a room has been secured, fix the labels. Time the journey and count errors. Suggested usability gate is both people can explain the gap and resolve it in under 90 seconds. Do not invent participant results.

Rehearse a 60-second run. Show the scan and confirm the desk size. Enter Beppu and show the 30 cm gap. Toggle the built-in desk to close it. Undo and widen the space to 125 cm. Finish on both variants and the unchanged inventory. Use clearly labeled sample data when offline and show the source of each decision. Do not suggest that the room has been furnished.

## Release

Run typecheck, lint, tests and production build. Start a clean production server and test 360 px, 390 px and desktop. Record any checks skipped. Keep the last working build. Verify that fixture reset does not touch user records, that scan secrets are absent from the client bundle, and that the app remains useful if the model is unavailable. The offline fallback assumes the app has already loaded. Do not promise offline installation or cross-device sync.
