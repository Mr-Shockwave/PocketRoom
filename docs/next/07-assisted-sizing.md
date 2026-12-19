# 07 · Test automatic sizing against known measurements

[Plan](README.md) · AI Digital Room · Owner A · Research after the demo

**Why the current scan stops at identification.** In an ordinary photo a small nearby desk and a larger distant desk can occupy the same pixels. Edges can be hidden, the surface can be tilted and the legs can stick out. A model can estimate a likely size from experience. For a moving decision, a 3 cm error can reverse the answer. The [scan contract](../../app/api/scan/route.ts) deliberately requests no centimeter values.

## Routes worth testing

| Existing approach | What it can provide | Cost, difficulty and decision |
| --- | --- | --- |
| [Manufacturer specifications](https://www.ikea.com/us/en/p/micke-desk-white-80213074/) | Dimensions for an exact product and size variant | Low. Let a person verify the model and read assembled dimensions. No scraping, catalog contract or new service. Typing two values is the baseline to beat. |
| [OpenCV perspective transformation](https://docs.opencv.org/4.5.3/dd/d52/tutorial_js_geometric_transformations.html) | A mapping between a photographed flat surface and a known rectangle on it | High. 3–5 person-days for a controlled browser prototype. A reference and reliable corner selection are required. Best first camera experiment. |
| [Google ARCore Depth](https://developers.google.com/ar/develop/depth) | Depth from multiple frames and motion on [supported Android hardware](https://developers.google.com/ar/devices) | High. Allow 1–2 weeks for one Android device prototype, including endpoint selection and testing. The current browser upload contains no live AR session. Check hardware first. |
| [Apple RoomPlan](https://developer.apple.com/videos/play/wwdc2022/10127/) | A native room scan with object bounds and dimensions on suitable Apple hardware | High. Useful reference for a later Apple pilot. It does not cover the tested Android setup or an unseen destination. |
| [Depth Pro](https://machinelearning.apple.com/research/depth-pro) | An estimated depth map from one image | Research only. Finding object boundaries, recovering scale accurately per item and testing hidden edges still require work. Review compute, licensing and errors before considering deployment. |

These are alternative experiments. Estimates assume one developer, suitable hardware in hand and access to test furniture. None is a prerequisite for the existing planner.

## First experiment · one rectangular tabletop

1. Measure a rigid rectangular reference in centimeters. Place it flat on the bare tabletop, with all corners visible. Capture the whole top from above. Reject blur, folded references, severe tilt, reflections or obscured edges. Avoid personal cards or documents.
2. Ask the user to mark four ordered reference corners and the tabletop corners. Use their physical correspondence to remove perspective on that plane. Compare opposite edge lengths. Let users adjust misplaced corners and see the result change.
3. Reject unstable or implausible results. A tiny reference can amplify tap error far away. A reference on the floor cannot calibrate the tabletop. The image box around the entire desk includes legs and background and cannot substitute for surface corners.
4. Label results “Estimated tabletop”. Ask whether the base or handles extend further and require a physical check for the outermost width and depth. Do not derive height, chair footprint, wall distance or free space from this calibration.
5. Keep estimates separate from [confirmed values](02-measurements.md). Never overwrite measured values or turn an unknown into a covered need automatically. If only estimates exist, keep “Check size”. Discard the image and corner coordinates at completion or cancellation.

## Decide whether to continue

**Proposed pilot** · Use 10 desks with tape-measured tabletop and outer footprint dimensions. Collect three views per desk. Develop on six desks, reserve four entirely unseen desks for evaluation. Include plain, cluttered, dark and reflective surfaces. Obtain permission before capture. Compare against timed manual entry.

Record each axis’s absolute error, the worst error, time, retries, abstentions and corrections. Report the number of valid estimates out of all attempts. Test openings slightly below, equal to and slightly above the measured dimensions and count how often the estimate would produce a false fit. Report results by desk as well as view.

A suggested threshold for a larger trial is usable results in at least 10 of 12 held-out views, median absolute error at most 2 cm per axis on accepted views and faster completion than manual entry. Investigate every false fit. Even a perfect small trial leaves confirmation mandatory. If the workflow is slower than a tape measure, stop at guided entry.
