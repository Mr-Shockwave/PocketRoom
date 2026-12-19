# 06 · Keep the phone demo usable and protect confirmed work

[Plan](README.md) · Both features · Owner A for continuity, B for checking saved copies

**Observed.** Android Chrome opened My room after the phone joined the same Wi-Fi. Earlier attempts timed out. The temporary phone preview expires near **05:23 JST on 20 December**. Its production build is separate from edits in the desktop development server. A successful connection does not establish that every camera, file format or reload works.

## Before submission

1. While the current phone link is active, try the example on Android. Open a desk, use the numeric keyboard, cancel, then make a named test plan, reload and reopen it. Keep testing separate from any personal room. Leave existing data intact.
2. Use an approved sample photo to check the file chooser and local preview. Cancel before sending. A new live scan consumes credits and requires a deliberate decision. Use example data if connectivity, quota or model access fails. Avoid private photos over a shared HTTP connection.
3. Prepare a desktop fallback on the same browser and origin where the example was rehearsed. Keep a separate backup of the pitch material. The [existing screenshots](../actual/) can explain the baseline when the server cannot run. Identify them as screenshots.
4. Plan for a fresh phone pairing on the final build only if it fits the rehearsal window. The QR link is temporary and tied to that connection. A new hostname, scheme or port can open a different local inventory. Never depend on an old phone plan being visible on the laptop.

**Low, 20–30 minutes.** No service sign-up. [MDN documents uneven camera capture support](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/capture). Keep file selection and manual entry. A future live camera stream via [getUserMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) needs a secure context. [Playwright emulation](https://playwright.dev/docs/emulation) complements a real keyboard and camera check.

## First follow-up · local backup and restore

[IndexedDB is specific to an origin](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) and [storage can be evicted](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria). For movers with intermittent connectivity, a user-controlled backup is a smaller initial commitment than account-based synchronization.

- Put export and import in the existing room settings. Export a versioned file with confirmed rooms, items, active room and independent plan snapshots. Define how edited example records are included. Keep every record a saved plan needs to stand alone. Exclude image bytes, detection boxes, raw responses, pairing links and credentials.
- Warn that the file can reveal belongings and locations. Let the owner choose where it goes. No automatic uploading or third-party transfer.
- Accept a bounded local file via the [browser File API](https://developer.mozilla.org/en-US/docs/Web/API/File_API/Using_files_from_web_applications). Validate schema version, unique IDs, dimensions, relationships and each plan against its embedded inventory. A removed live item can legitimately exist in an old plan.
- Show room, item and plan counts before applying anything. Start with restore into an empty workspace or a clearly identified untouched demo. For a populated workspace, refuse to overwrite and offer export first. Defer merging. Validate before changing any state, write once in a transaction and report success only when committed.

**Medium–high, 2–4 person-days.** Test an Android-to-desktop round trip, an older valid file, duplicate IDs, an unsupported version, invalid dimensions, quota failure and interruption. Failure leaves the previous workspace intact. After restoring, edit a source, reopen the old copies and compare them.

## Before a wider pilot

Use stable HTTPS, authenticated access to paid scans, per-user quotas, request limits and a way to revoke access. The current in-memory throttle is for the private demo. [OWASP’s REST guidance](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html) covers HTTPS and limiting requests. Estimate hosting and identity separately once the audience is known. No pilot deployment is part of this plan.
