# 10667 Manchac Pass Ave: launch checklist

Ad landing page for 10667 Manchac Pass Ave, Baton Rouge, LA 70817 (The Landing at Mallard Lakes),
listed by Calvin A. Clement, Pennant Real Estate. Built from property template `343b154`, with its
own brand, sections and stylesheet (see "What's different" below).

## Before ads go live (blocking)

1. **Set up lead delivery in Vercel.** Without these, `/api/lead` logs the lead and still shows the
   visitor a success screen, so the lead is lost.

   | Var | Value |
   | --- | --- |
   | `SENDGRID_API_KEY` | DMR SendGrid key |
   | `SENDGRID_FROM_EMAIL` | verified sender |
   | `LEAD_NOTIFY_EMAIL` | `Calvin@PennantRealEstate.com,` + the DMR inbox |
   | `LEAD_AUTORESPONDER` | `1` (optional) |
   | `LEAD_WEBHOOK_URL` | optional (Close / Zapier) |
   | `TWILIO_*` | optional, SMS to Calvin for speed-to-lead |

   Send one test lead from each form (hero card, tour form, Owner's File) after deploying.
2. **Confirm Calvin will send the Owner's File.** The page promises: site plan and recorded plat,
   room dimensions, deed restrictions (original plus both amendments) and HOA, utility history,
   and the upgrade record. All of these are in `_intake/Documents` and the amenities PDF. Either
   Calvin attaches them when he replies, or we put a link in the autoresponder.
3. **Domain:** set `siteUrl` in `site.config.ts` (currently the placeholder
   `https://10667-manchac-pass.vercel.app`).
4. **Tracking IDs:** none set yet. Add GTM (or the Meta pixel, Google Ads ID and lead label,
   and Clarity) in `site.config.ts` → `tracking`.

## Confirm with Calvin

Rule (same as 389 Reservoir): where sources disagree, the page follows Calvin's Typeform (Dec 7 2026).
The brochure ("10667 Manchac Pass Amenities.pdf") fills everything else.

1. **Price: $2,495,000** (Typeform). The brochure says $2,695,000, so the page shows
   "Price Improved" with $2,695,000 struck through and "$200,000 less". Confirm the reduction
   is official and that he's happy to advertise it. If not, remove `previousPrice` and `status`.
2. **Baths: 5.5** (brochure). The Typeform says 5, probably because the field took whole numbers only.
3. **Living area: 4,848 sq ft** (Typeform; it also appears in his film). The brochure says ~5,000,
   with ~7,600 under roof.
4. **Land:** "5 acres, including a separate 0.51-acre lot", from the brochure body copy. The
   brochure's opening line reads as if the 0.51 acre might be extra. Confirm which.
5. **Generator "installed in 2026"** and the 2024 closet are taken as written.
6. **"Fewer than 1% of buildings"** is attributed to the builder on the page, not stated as fact.
7. **Taxes and MLS #** show "Ask Calvin" / are hidden. Send them if he wants them shown
   (`property.mlsNumber`, specs Financials).
8. **Headshot** (`public/images/agent/`, then `agent.photoSrc`): the card shows "CC" initials
   until we have one. A Pennant logo file is optional.
9. **Full-resolution twilight shot.** The hero (`front-elevation-dusk`) came in at 1448×1086.
   The photographer's full-size export will look sharper on large screens.

## What's on the page

Hero (twilight photo; one-tap Owner's File card with the price change) → facts strip → ticker →
I The Estate → the film → II The Land (aerial loop, site plan drawing, pond/trail/boat launch) →
III A Day Here → IV The House (gallery, 56 photos) → four room features → Owner's File offer →
V Built Differently (systems and upgrade timeline) → builder quote → VI Details → VII Location →
tour form with the agent card → footer.

Conversion paths: hero card (opens the form on step 2), tour and Owner's File CTAs in every
section, a tour prompt when the film ends, a desktop exit prompt (once per session, after 15s,
skipped for anyone who has already opened a form), and the sticky mobile bar.

Ad deep links: `/#tour` opens the tour form, `/#details` opens the Owner's File form.

Extra analytics events: `video_play`, `video_complete`, `exit_intent`, on top of the template's
`generate_lead`, `lead_form_open`, `lead_step`, `phone_click`, `email_click` and `gallery_open`.

## Media

- **Photos:** 48 of the 68 shoot photos, renamed by room, in `public/images/property/`.
  Near-duplicates were left out; the originals are in `_intake/ALL Photos`.
- **Aerial and community stills** (`public/images/aerial/`) are frames from "The Life Video",
  cropped to remove its captions.
- **`public/videos/estate-loop*.mp4`:** about 10s of caption-free drone footage from the same
  film (3.0 MB desktop, 0.8 MB phone), behind The Land.
- **`public/videos/the-estate-film.mp4`:** the full 90s film at 720p (21 MB). It only loads when
  someone presses play.
- "Teaser Video.mov" ends on "Coming soon…" and is not used.

## What's different from the template

Own stylesheet and brand (Newsreader / Manrope / DM Mono, bayou black, limestone, heart-pine
amber). New sections in `components/Sections.tsx` (Ticker, Film, Land, Day, Rooms, OwnersFile,
Craft), new `FilmModal`, `LandVideo` and `ExitIntent` components, and new optional config types
in `lib/types.ts`. Two of these are worth porting back to the template:
- `data-answer` pre-fill on `data-open-lead-form`, used by the hero card
- the `open-lead-form` window event, so any component can open a form
