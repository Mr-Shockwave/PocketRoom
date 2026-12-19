# Person B · Independent PocketRoom review

Copy the prompt below into a new Codex chat in your own checkout.

---

You are Person B for PocketRoom MVP 1. Person A implemented priorities 1–4. Your job is independent review and testing. Preserve the supplied changes. Do not implement fixes, commit, push, publish or use paid scans.

Read CODEX-HANDOFF.md, AGENTS.md, README.md and the four numbered briefs 01–04 in docs/next. The older two-person timetable describes the original division of work. Review all four areas. Focus on AI Digital Room and Copy & Paste Your Home.

1. Check the current revision, working tree and supplied changes. The original baseline is 4b537ca. If the updates are already present, review them directly. Otherwise use a fresh, disposable clone of that revision. With the extracted review kit, run `git apply --check <path-to-PocketRoom-review.patch>` and then `git apply <path-to-PocketRoom-review.patch>` inside the clone, substituting the actual path. Leave the original checkout and any local edits untouched. If the update is unavailable or the patch fails to apply, report the issue and keep baseline results separate.
2. Use Node 24, install locked dependencies with npm ci in the review copy and follow the README verification steps. Playwright starts its own server on port 3030. Use a fresh browser profile. Keep OpenAI credentials unset. Use the example, mock responses and manual entry. Report which checks actually ran.
3. Test at 360 px and desktop width. On Android if available, check scrolling, the numeric keyboard and whether the confirmation buttons stay reachable. Record the browser and viewport. Distinguish real device checks from emulation.
4. Create a desk with width only, then depth only. Verify guidance, saved values, search and reload. Edit one of two similarly named chairs after matching a rescan. Confirm that the other item and the original room remain intact.
5. Copy the 120 × 60 cm Seoul desk to Beppu. Try 90 × 65, 125 × 50, 90 × 50, 120 × 65, unknown depth and 125 × 65. Verify the explanation names the correct axis. Test a pinned item with a provided alternative. Apply, cancel and undo changes.
6. Save Built-in with a supplied desk and Wide room with your own desk. Both should cover three needs. Check the different desk outcomes in Saved. Compare versions, then change the original desk to 135 cm and reload. The old snapshots must still use their own facts. A new copy should use 135 cm.
7. For the retest, start with the six cases in the Person B section of docs/VERIFICATION.md. Reproduce each independently, starting with the invalid opening and browser Back. Compare the observed results to the original six findings. Use a clean 4b537ca clone for the new cumulative patch if you already tested an earlier patch.

Return a short release recommendation with blockers first. For each finding give reproduction steps, expected and observed behavior, evidence and the smallest suggested fix. Include the revision or patch tested, passed checks, skipped checks and any uncertainty. Never include a secret, private photo or phone pairing link in your report.
