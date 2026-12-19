# 01 | Separate what someone owns from what the next room needs

**Problem.** A user can own two chairs, need one seat and find a chair already in the next room. Copying the item list directly would create duplicates and editing the destination could corrupt the inventory. This is the central product decision. See RESEARCH R1–R4.

**Implementation.** Create a small lib/domain folder with serializable types, runtime schemas and pure constructors. Use stable generated IDs rather than array indexes or display labels. Keep four boundaries.

1. ScanCandidate is disposable, is never confirmed by AI, and has a temporary ID, category, label, optional image rectangle and scan ID.
2. InventoryItem records the confirmed physical object, its location and optional personal notes or price. Room holds a city and room name. Items keep their identity when renamed or moved. Group by room ID. Keep unknown measurements null.
3. Setup holds user-approved needs and preferred item references. Offer a “Study corner” preset with work surface, seating and task lighting. A user can omit a need, add it when a detection was missed or choose a different source item. A template need without a physical item must never create ownership. Specific selected objects can be pinned. Source changes never silently change saved plans.
4. DestinationPlan stores a new ID, source room ID, source revision, selected item snapshots, selected needs, destination inputs, user choices, created time and revision. Each saved copy owns its inputs. Derive the output every time. No extra mutable progress counter. A preview reads a frozen copy plus current draft edits.

Use this minimum TypeScript shape or a compatible equivalent. UI copy is independent of enum names.

```ts
type Kind = 'desk' | 'chair' | 'lamp' | 'other'
type Need = 'surface' | 'seat' | 'light'
type Size = {widthCm:number|null, depthCm:number|null}
type Item = Size & {id:string, roomId:string, label:string, kind:Kind,
  location:string, source:'manual'|'scan'|'example'}
type Slot = {need:Need, itemId:string|null, pinned:boolean}
type Inputs = {city:string, deskSpace:Size, provided:Need[]}
type Status = 'own'|'provided'|'missing'|'verify'|'conflict'
type Result = {need:Need, status:Status, itemId:string|null,
  reason:string, details:Record<string,number|string>}
```

Prevent duplicate slot keys, references to absent or incompatible items and a single object filling two needs. Items of kind other stay searchable. In MVP 1 a user must explicitly recategorize one before assigning a supported need. Store human-readable labels separately from matching categories. Optional purchase notes never affect the transfer.

**Exit test.** Save two variants, rename a source desk, reload and confirm the saved desk label and dimensions remain unchanged in both variants. Deleting a draft leaves the original untouched. “Start again from current room” creates a fresh snapshot. A fixture reset must leave real records alone.
