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
   | `LEAD_AUTORESPONDER` | leave unset: no automatic email to leads (decided Dec 9) |
   | `LEAD_WEBHOOK_URL` | optional (Close / Zapier) |
   | `TWILIO_*` | optional, SMS to Calvin for speed-to-lead |

   Send one test lead from each form (hero card, tour form, Owner's File) after deploying.
2. **Confirm Calvin will send the Owner's File.** The page promises: site plan and recorded plat,
   room dimensions, deed restrictions (original plus both amendments) and HOA, utility history,
   and the upgrade record. All of these are in `_intake/Documents` and the amenities PDF. Either
   Calvin attaches them when he replies, or we put a link in the autoresponder.
3. **Domain:** set `siteUrl` in `site.config.ts` (currently the placeholder
   `https://10667manchacpass.vercel.app`).
4. **Tracking IDs:** none set yet. Add GTM (or the Meta pixel, Google Ads ID and lead label,
   and Clarity) in `site.config.ts` → `tracking`.

## Lead emails going to spam (fix before ads go live)

The Dec 9 test lead landed in spam. Cause: **dmrmedia.org has no email authentication at
all.** Checked Dec 9: no SPF, no DKIM (neither SendGrid nor Google Workspace) and no DMARC.
SendGrid is sending "from team@dmrmedia.org" and Gmail cannot verify it, so it is treated as
possible spoofing. Every DMR site sending from that address has the same problem. DNS is at
Namecheap (registrar-servers.com); mail is Google Workspace.

1. **SendGrid domain authentication.** SendGrid → Settings → Sender Authentication →
   Authenticate Your Domain → DNS host Namecheap → domain `dmrmedia.org`, automated security on.
   It gives three CNAMEs (`em####`, `s1._domainkey`, `s2._domainkey`). Add them in Namecheap →
   Advanced DNS (Host is just the part before `.dmrmedia.org`), then click Verify in SendGrid.
2. **SPF.** Namecheap TXT, host `@`: `v=spf1 include:_spf.google.com ~all`.
   SendGrid's SPF rides on the `em####` CNAME, so the root record only needs Google.
3. **Google Workspace DKIM.** Admin console → Apps → Google Workspace → Gmail → Authenticate
   email → Generate new record, add the `google._domainkey` TXT, then Start authentication.
4. **DMARC.** Namecheap TXT, host `_dmarc`: `v=DMARC1; p=none; rua=mailto:team@dmrmedia.org`.
   Start at `p=none`; tighten later once reports look clean.
5. **SendGrid → Settings → Tracking → Click Tracking: off.** It rewrites the Call and Email
   buttons into sendgrid.net redirect links, which look like phishing in an alert email.
6. **Optional, recommended:** once step 1 verifies, change `SENDGRID_FROM_EMAIL` in Vercel to
   `leads@dmrmedia.org` (no mailbox needed) and redeploy, so the alert is not team@ emailing
   team@. Mark the Dec 9 test "Not spam" in Gmail.

DNS can take up to an hour. Then send another test (local, team-only) and check the headers
show `spf=pass`, `dkim=pass` and `dmarc=pass`.

## Confirm with Calvin

Rule (same as 389 Reservoir): where sources disagree, the page follows Calvin's Typeform (Dec 7 2026).
The brochure ("10667 Manchac Pass Amenities.pdf") fills everything else.

1. **Price: $2,495,000** (Typeform). The brochure says $2,695,000, so the Details section shows
   $2,695,000 struck through, once. Confirm the reduction is official and that he's happy to
   advertise it. If not, remove `previousPrice`.
2. **Baths: 5.5** (brochure). The Typeform says 5, probably because the field took whole numbers
   only, and the eXp Realty syndication says 6. Confirm.
3. **Living area: 4,848 sq ft** (Typeform; it also appears in his film). The brochure says ~5,000,
   with ~7,600 under roof.
4. **Land:** "5 acres, including a separate 0.51-acre lot", from the brochure body copy. The
   brochure's opening line reads as if the 0.51 acre might be extra. Confirm which.
5. **Generator "installed in 2026"** and the 2024 closet are taken as written.
6. **"Fewer than 1% of buildings"** is attributed to the builder on the page, not stated as fact.
7. **MLS# 2026014227** comes from the public listings (The Advocate, eXp Realty), not from Calvin.
   Confirm it. Taxes still show "On request".
8. **Full-resolution twilight shot.** The hero (`front-elevation-dusk`) came in at 1448×1086.
   The photographer's full-size export will look sharper on large screens.

## What's on the page

Hero (twilight photo; one-tap Owner's File card) → facts strip → ticker → The Estate → the film →
The Land (aerial loop, interactive site plan, pond / trail / neighborhood aerial) →
The House (gallery, 56 photos) → four room features → Owner's File offer → Built Differently
(systems and upgrade timeline) → builder quote → Details → Location → tour form with the agent
card → footer.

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
