# Vizag Aqua V2 — Cross-Platform Data Model

All 16 entities use identical camelCase field names, ID prefixes, ISO-8601 timestamps, and enums across Web (`src/types/v2.ts` + IndexedDB) and Android (`data/Models.kt` + Room).

## Common Provenance Field

Every entity carries:

```ts
recordSource: 'sample' | 'user' | 'verified';
```

- `sample`: Realistic demonstration data shipped in JSON seeds.
- `user`: Created or edited locally on the current device.
- `verified`: Sample dataset marked as reference/verified baseline (never represented as live government telemetry).

## Entity Catalog

| Entity | ID Prefix | Primary Purpose | Key Enums |
| :--- | :--- | :--- | :--- |
| `UserProfile` | `USR-` | Resident/supplier/moderator/admin profile | `role: resident \| supplier \| moderator \| admin`, `preferredLanguage: en \| te`, `theme: light \| dark \| system` |
| `Locality` | `LOC-` | Visakhapatnam areas & water availability | `waterStatus: adequate \| limited \| critical \| unknown`, `demandLevel: low \| normal \| high \| peak` |
| `Community` | `COM-` | Colony, apartment, or ward groups | `type: colony \| apartment \| ward` |
| `CommunityMember` | `MEM-` | Local community memberships | `role: member \| moderator` |
| `CommunityPost` | `PST-` | Feed items, polls, announcements, tanker pools | `postType: update \| shortage \| announcement \| poll \| shared_tanker`, `moderationStatus: visible \| hidden \| resolved` |
| `WaterReport` | `RPT-` | Shortage, leakage, contamination, overflow alerts | `category: shortage \| leakage \| contamination \| overflow \| dry_borewell`, `severity: low \| medium \| high`, `status: open \| acknowledged \| in_progress \| resolved` |
| `WaterSupplier` | `SUP-` | Water plants, RO hubs, tanker operators | `waterTypes: ro_drinking \| borewell \| municipal_filtered \| tanker_domestic` |
| `SupplierVehicle` | `VEH-` | Tanker fleet capacity & meter info | `waterType` |
| `WaterProduct` | `PRD-` | 20L RO can & tanker SKUs | `productType: can20 \| tanker3k \| tanker5k \| tanker10k \| custom` |
| `Booking` | `BKG-` | Demo booking header + `idempotencyKey` | `fulfillmentMode: pickup \| delivery`, `status: pending \| accepted \| preparing \| out_for_delivery \| completed \| cancelled \| rejected` |
| `BookingItem` | `BIT-` | Line items per booking | — |
| `DeliveryUpdate` | `DLV-` | Chronological status timeline per booking | `actorRole: resident \| supplier \| admin \| system` |
| `Review` | `REV-` | Supplier ratings (`1..5`) & comments | — |
| `WaterQualityReport` | `WQR-` | TDS, pH, chlorine, turbidity records | — |
| `Notification` | `NTF-` | Local bilingual alerts | `category: booking \| alert \| community \| conservation \| system` |
| `AdminContent` | `CNT-` | Editable tips, RWH guides, banners, FAQs | `contentType: conservation_tip \| rwh_guide \| banner \| faq \| civic_idea` |

## Validation Rules

- Booking quantity: integer `1..50`
- Rating: integer `1..5`
- Coordinates: Visakhapatnam bounding box (`lat 17.55..18.00`, `lng 83.00..83.60`)
- TDS ppm: `0..2000`; pH: `0..14`
- 20L Can pickup price: flat `₹15`; delivery price: clamped `₹20..₹30`
- Duplicate submission guard: `idempotencyKey` checked before insert on bookings and reports.
