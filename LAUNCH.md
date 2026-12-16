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

## Confirmed with Calvin (Dec 11)

- **Price $2,495,000**, no strikethrough. The $2,695,000 brochure price included the extra lot and
  was never on MLS. Calvin has an updated brochure (not in `_intake` yet).
- **Land:** 5 acres. The adjoining 0.51-acre lot is a separate parcel, negotiable with the sale.
- **Baths 5.5. MLS# 2026014227** confirmed.
- **Square footage:** "nearly 5,000" / "~5,000" in marketing copy (`sqftDisplay`); the Details
  table keeps the documented 4,848.
- **Location:** say Baton Rouge first (out-of-town buyers search by city), St. George second.
- **Gated community** is pushed harder: hero eyebrow, ticker, overview, site plan, SEO title.
- **Pool** reads "resort-style".

Rick's replies (Dec 11):
- Community land is **about 18 acres** (not 20+). Page updated. The brochure still says "more
  than twenty acres" and "five private acres, including a separate 0.51 acre lot": tell Calvin.
- Updated brochure ($2,495,000) is now `_intake/10667 Manchac Pass Amenities.pdf`.
- Owner's File: Calvin prefers gated, defers to us. Form is now one tap (timeline) + name and
  email, phone optional. Utility history will be a 6-month average from Rick.

Dec 14 (Calvin, Rick, Ashlee):
- Greenspace now "nearly 20 acres of shared wooded greenspace", matching the revised video wording.
  Rick: ~18 or ~20 are both fine; avoid calling it HOA property.
- MLS sq ft: living 4,848, non-living 2,895, total 7,743.
- Owner's File: email + phone required, then an instant download on the success screen
  (`forms.request.downloads`). Currently the amenities sheet (`public/files/`); add the floor plan
  when it's built. No email autoresponder yet.
- Credits under the ledger: The Precision Construction Group logo (pcgbr.com), Ourso Designs,
  Inspired Closets Baton Rouge, Andersen Windows.
- Client files saved in `_intake/From PCG Dec 11/` (logo, A100 floor plans, amenity list .docx,
  Lot 12 map). Dropbox brochure (Dec 13) is now `_intake/10667 Manchac Pass Amenities.pdf`.

Still open:
1. Floor plan: DONE Dec 14 (section `#floor-plan`, PDF in the Owner's File). Schematic from
   `02-A100-FLOOR PLANS-REVISED-10-13.pdf`; sizes approximate. Primary closet addition: Rick, Dec 15:
   ~19' x 14', the width of the primary bath, behind it (drawn dashed). Rebuild the PDF
   with `scripts/build-floor-plan-pdf.sh` after editing `floorPlan` in site.config.ts.
   Dec 16: Ashlee (PCG) sent a cleaned A100 (no title block) and asked us to sketch in the
   closet, primary bedroom beams and mechanical yard. The PDF is now 2 pages: the wings plan,
   then her A100 flattened to a 200 dpi image (so nothing hidden under her white-outs survives),
   with: closet 19'x14' (island, window seat, hanging walls, per the closet photo), two exposed
   beams across the primary bedroom (from the primary-suite photo), a fenced mechanical yard
   along the west wall of the primary wing (approximate, from the drone top-down), MLS areas
   (4,848 / 2,895 / 7,743) in place of the old area table, the A200 section marker removed and
   the address in the title column. Source: `assets/floor-plan-detailed.pdf`, edits in
   `scripts/edit-detailed-floor-plan.py`. Her markup dropped the game room bar; asked whether
   to put it back. Mechanical yard and beam count need her OK.
2. Hero intro (Rick asked): DONE Dec 14. Plays once per visit before the loop: the lower 48 down
   to the house, turning to match the drone's heading, then dissolving into our drone top-down and
   into the loop's first frame. Imagery, all public domain: USGS The National Map (NASA Blue
   Marble, USDA NAIP), plus NASA's Landsat mosaic for the regional scales where the USGS mosaic is
   broken around the lakes. Files are zoom-intro*.mp4 (renamed from hero-intro* to bust caches;
   rename again if you rebuild after it has gone live, since videos cache for a day). Rebuild with `scripts/build-zoom-intro.sh` (also after any hero-loop rebuild).
   Skipped for reduced-motion and data-saver visitors, like the loop.
3. Revised film: the current film says "20 Additional Acres ... Part of Your Private HOA" at ~57 s.
   Rick wants no HOA reference in the video; the editor is changing it to "Nearly 20 Acres of
   Shared Wooded Greenspace". Calvin will put it in the Dropbox. Swap the-estate-film.mp4 (the
   hero loop and zoom intro don't use that shot).
4. 0.51-acre lot: page says "5 acres, with the adjoining 0.51-acre lot available by negotiation".
   Rick is OK with it (Dec 15); Calvin approved the wording Dec 15. DONE.
5. Amenity list vs brochure: Rick, Dec 15, the amenity list is right. Page now says three-car
   garage with attached workshop (overhead door), Inspired Closets 2023, pool equipment 2023.
   Ice machine (200 lb 2022 vs 227 lb new) not answered; page still says 227 lb.
6. Taxes still "On request". Full-resolution twilight photo still wanted.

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
