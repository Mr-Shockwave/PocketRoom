# 02 | Capture a useful photo on an ordinary phone

**Problem.** Camera support varies. Rotation, a dark room, unsupported formats and large files can make a good model look broken. A room photo can expose private information. See RESEARCH R6, R8, R9.

**Implement** a client-side CapturePanel with camera, choose photo, use example, and manual entry. Use a file input with capture="environment" for the camera action and a separate ordinary file picker. The hint is optional. On desktop open the picker. Keep one photo per scan, with repeated scans allowed for another view.

1. Give a one-line tip to include the whole object, avoid personal documents, and use good light. Do not require a room-wide shot. A single item is valid.
2. Preview locally first. Support JPEG, PNG and WebP. Decode using the browser and respect EXIF orientation exactly once. If unsupported, including undecodable HEIC, explain how to select a JPEG or enter manually. Suggested guards are 15 MiB raw file, 32 megapixels decoded, a 1,280 px maximum long edge and an output target below 1 MiB. Use a resized canvas, JPEG toBlob, and a bounded retry at a lower quality. Do not enlarge small images. Fail visibly on decode, zero-size image or empty blob.
3. Show the exact resized image used for detection. Disclose “Scan sends this photo to OpenAI. PocketRoom saves only confirmed item details on this device.” Only send on explicit Scan. Do not promise provider deletion. Never send the example inventory, a room name or location alongside an image. Discard photo bytes and object URLs on replacement or leaving review. No image logging, analytics payloads, persistence or public image URLs.
4. Use a state machine from idle through preview, scanning, review and saved. Make cancel, retake and manual paths available. Abort old requests on new scan or exit. Use a request ID to ignore late results. Disable duplicate submissions without locking the review UI indefinitely.

**Verify.** Portrait photo, landscape photo, rotated phone image, picker cancellation, undecodable image, oversized file, denied camera, back during scan, two retakes in quick succession. Confirm no image leaves the device before Scan and only the newest response can populate the review list.
