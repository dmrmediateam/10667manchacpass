import Image from "next/image";
import { Lockup } from "@/components/BrandMark";
import { site } from "@/site.config";
import { fullAddress, priceReduction, telHref } from "@/lib/format";
import { CtaLink, MailIcon, PhoneIcon, Title } from "@/components/ui";
import LeadForm from "@/components/LeadForm";
import LandVideo from "@/components/LandVideo";
import { PlayIcon } from "@/components/Hero";
import type { TitleLine } from "@/lib/types";

/* ==========================================================================
   The page's static sections, server-rendered. Motion is opted into with
   data-reveal / data-stagger / data-parallax / data-count (Motion.tsx); forms
   open via data-open-lead-form (LeadModal.tsx), the film via data-open-film.

   The page reads like an architect's monograph: numbered chapters, figure
   captions in mono, photographs doing the talking.
   ========================================================================== */

function Chapter({ n, label }: { n: string; label: string }) {
  return (
    <p className="chapter">
      <span className="chapter__n">{n}</span>
      <span className="chapter__rule" aria-hidden="true" />
      <span className="chapter__label">{label}</span>
    </p>
  );
}

function Heading({ lines, className = "" }: { lines: TitleLine[]; className?: string }) {
  return (
    <h2 className={`display ${className}`}>
      <Title lines={lines} />
    </h2>
  );
}

function Fig({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <figcaption className="fig">
      <span>Fig. {n}</span>
      {children}
    </figcaption>
  );
}

export function Ticker() {
  const items = site.ticker ?? [];
  if (!items.length) return null;
  const loop = [...items, ...items];
  return (
    <div className="ticker" aria-label="Highlights">
      <div className="ticker__track">
        {loop.map((item, i) => (
          <span key={i} className="ticker__item" aria-hidden={i >= items.length ? true : undefined}>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Overview() {
  const { overview } = site;
  return (
    <section className="overview light" id="overview">
      <div className="container">
        <Chapter n="I" label={overview.eyebrow} />
        <div className="overview__head">
          <Heading lines={overview.titleLines} className="overview__title" />
          <p className="overview__lede" data-reveal="up">
            {overview.lede}
          </p>
        </div>

        <div className="overview__grid">
          <figure className="overview__media" data-reveal="clip">
            <div className="overview__frame">
              <div className="parallax" data-parallax="0.06">
                <Image src={overview.imageSrc} alt={overview.imageAlt} fill sizes="(max-width: 900px) 100vw, 60vw" />
              </div>
            </div>
            <Fig n="01">{overview.imageAlt}</Fig>
          </figure>

          <div className="overview__copy" data-reveal="up">
            <dl className="stats">
              {overview.stats.map((stat) => (
                <div key={stat.label} className="stats__item">
                  <dd {...(stat.count ? { "data-count": "" } : {})}>{stat.value}</dd>
                  <dt>{stat.label}</dt>
                </div>
              ))}
            </dl>
            <p className="body-text">{overview.body}</p>
            <CtaLink cta={overview.cta} className="btn btn--ink" arrow />
          </div>
        </div>

        <ol className="highlights" data-stagger>
          {overview.highlights.map((h) => (
            <li key={h.title} className="highlight">
              <span className="highlight__kicker">{h.kicker}</span>
              <h3>{h.title}</h3>
              <p>{h.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Film() {
  const { film } = site;
  if (!film) return null;
  return (
    <section className="film" id="film" aria-label="Property film">
      <a href="#film" className="film__poster" data-open-film="film-section" aria-label={`Play the ${film.duration} property film`}>
        <div className="parallax" data-parallax="0.12">
          <Image src={film.poster} alt="" fill sizes="100vw" />
        </div>
        <span className="film__shade" />
        <span className="film__content">
          <span className="eyebrow">{film.eyebrow}</span>
          <span className="film__title">
            <Title lines={film.titleLines} />
          </span>
          <span className="film__body">{film.body}</span>
        </span>
        <span className="film__play">
          <span className="film__ring" />
          <PlayIcon />
          <span className="film__time">{film.duration}</span>
        </span>
      </a>
    </section>
  );
}

/** The lot, redrawn from the builder's site plan: long and deep, house at the cul-de-sac end. */
function SitePlan() {
  const plan = site.land?.plan;
  if (!plan) return null;
  const legend = [plan.front, plan.house, plan.rear, plan.beyond];
  return (
    <figure className="siteplan" data-reveal="fade">
      <svg viewBox="0 0 1100 300" className="siteplan__svg" role="img" aria-label="Simplified site plan of the five-acre lot">
        <defs>
          <pattern id="hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="10" className="siteplan__hatch" />
          </pattern>
        </defs>
        {/* Community woods beyond the rear line */}
        <rect x="968" y="18" width="126" height="264" fill="url(#hatch)" className="siteplan__woods" />
        {Array.from({ length: 14 }, (_, i) => (
          <circle
            key={i}
            cx={992 + (i % 3) * 38 + (Math.floor(i / 3) % 2) * 16}
            cy={40 + Math.floor(i / 3) * 52}
            r={13}
            className="siteplan__tree"
          />
        ))}
        {/* Lot outline */}
        <path className="siteplan__lot" d="M78 40 L960 40 L960 262 L34 262 Z" pathLength={1} />
        {/* Setback */}
        <path className="siteplan__setback" d="M96 56 L944 56 L944 246 L62 246 Z" />
        {/* Mown lawn bands */}
        {[300, 420, 540, 660, 780, 900].map((x) => (
          <line key={x} x1={x} y1="60" x2={x} y2="242" className="siteplan__mow" />
        ))}
        {/* Drive and cul-de-sac */}
        <path className="siteplan__drive" d="M18 292 C 70 270, 92 248, 120 222 S 170 190, 190 182" />
        <circle cx="10" cy="296" r="30" className="siteplan__culdesac" />
        {/* Residence: L-shaped house around the pool courtyard */}
        <g className="siteplan__house">
          <path d="M120 118 h120 v34 h-46 v96 h-74 Z" />
          <rect x="196" y="160" width="40" height="24" className="siteplan__pool" />
          <rect x="196" y="190" width="16" height="16" className="siteplan__pool" />
          <rect x="246" y="196" width="52" height="40" />
        </g>
        {/* Markers */}
        {[
          [34, 262],
          [210, 128],
          [600, 150],
          [1030, 150],
        ].map(([x, y], i) => (
          <g key={i} className="siteplan__marker" transform={`translate(${x} ${y})`}>
            <circle r="15" />
            <text y="5" textAnchor="middle">
              {i + 1}
            </text>
          </g>
        ))}
        <g className="siteplan__north" transform="translate(560 286)">
          <text textAnchor="middle">5 ACRES · LARGEST LOT IN THE LANDING</text>
        </g>
      </svg>
      <ol className="siteplan__legend">
        {legend.map((item, i) => (
          <li key={item}>
            <span>{i + 1}</span>
            {item}
          </li>
        ))}
      </ol>
      <figcaption className="fig">
        <span>Fig. 02</span>
        {plan.note}
      </figcaption>
    </figure>
  );
}

export function Land() {
  const { land } = site;
  if (!land) return null;
  return (
    <section className="land" id="land">
      <LandVideo src={land.videoSrc} srcMobile={land.videoSrcMobile} poster={land.poster} />
      <div className="land__shade" />
      <div className="container land__inner">
        <Chapter n="II" label={land.eyebrow} />
        <div className="land__head">
          <Heading lines={land.titleLines} />
          <div data-reveal="up">
            <p className="body-text">{land.body}</p>
            <CtaLink cta={land.cta} className="btn btn--accent" arrow />
          </div>
        </div>

        <dl className="land__facts" data-stagger>
          {land.facts.map((fact) => (
            <div key={fact.label}>
              <dd data-count="">{fact.value}</dd>
              <dt>{fact.label}</dt>
            </div>
          ))}
        </dl>

        <SitePlan />

        <div className="land__cards" data-stagger>
          {land.cards.map((card, i) => (
            <figure key={card.label} className="land-card">
              <div className="land-card__media">
                <Image src={card.src} alt={card.label} fill sizes="(max-width: 900px) 100vw, 33vw" />
              </div>
              <figcaption>
                <span className="land-card__n">0{i + 3}</span>
                <strong>{card.label}</strong>
                <span>{card.body}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Day() {
  const { day } = site;
  if (!day) return null;
  return (
    <section className="day light" aria-label={day.eyebrow}>
      <div className="container">
        <Chapter n="III" label={day.eyebrow} />
        <Heading lines={day.titleLines} className="day__title" />
        <ol className="day__grid" data-stagger>
          {day.moments.map((m) => (
            <li key={m.time} className="moment">
              <div className="moment__media">
                <Image src={m.src} alt={m.alt} fill sizes="(max-width: 900px) 100vw, 33vw" />
                <span className="moment__time">{m.time}</span>
              </div>
              <h3>{m.title}</h3>
              <p>{m.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Rooms() {
  return (
    <section className="rooms" aria-label="The rooms">
      {site.splits.map((split, i) => (
        <article
          key={split.imageSrc}
          className={`room room--${split.tone}${split.tone === "light" ? " light" : ""}${split.reverse ? " room--reverse" : ""}`}
        >
          <figure className="room__media" data-reveal="clip">
            <div className="parallax" data-parallax="0.08">
              <Image src={split.imageSrc} alt={split.imageAlt} fill sizes="(max-width: 900px) 100vw, 58vw" />
            </div>
          </figure>
          <div className="room__content">
            <div className="room__inner" data-reveal="up">
              <p className="room__index">
                <span>{String(i + 1).padStart(2, "0")}</span> / {String(site.splits.length).padStart(2, "0")}
              </p>
              <p className="eyebrow">{split.eyebrow}</p>
              <Heading lines={split.titleLines} />
              <p className="body-text">{split.body}</p>
              <CtaLink cta={split.cta} className="link-arrow" arrow />
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}

export function OwnersFile() {
  const { ownersFile } = site;
  if (!ownersFile) return null;
  return (
    <section className="owners" aria-label={ownersFile.eyebrow}>
      <div className="container owners__inner">
        <div className="owners__intro" data-reveal="up">
          <p className="eyebrow">{ownersFile.eyebrow}</p>
          <Heading lines={ownersFile.titleLines} />
          <p className="body-text">{ownersFile.body}</p>
          <CtaLink cta={ownersFile.cta} className="btn btn--accent btn--large" arrow />
          <p className="owners__fine">Free. No obligation. Sent by the listing agent, not a call center.</p>
        </div>
        <ol className="owners__list" data-stagger>
          {ownersFile.items.map((item, i) => (
            <li key={item.title}>
              <span className="owners__tab">{String.fromCharCode(65 + i)}</span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Craft() {
  const { craft } = site;
  if (!craft) return null;
  return (
    <section className="craft light" aria-label={craft.eyebrow}>
      <div className="container">
        <Chapter n="V" label={craft.eyebrow} />
        <div className="craft__grid">
          <div className="craft__copy">
            <Heading lines={craft.titleLines} />
            <p className="body-text" data-reveal="up">
              {craft.body}
            </p>
            <div className="craft__pillars" data-stagger>
              {craft.pillars.map((pillar) => (
                <div key={pillar.title} className="pillar">
                  <h3>{pillar.title}</h3>
                  <p>{pillar.body}</p>
                </div>
              ))}
            </div>
          </div>
          <figure className="craft__media" data-reveal="clip">
            <div className="craft__frame">
              <Image src={craft.imageSrc} alt={craft.imageAlt} fill sizes="(max-width: 900px) 100vw, 40vw" />
            </div>
            <Fig n="07">{craft.imageAlt}</Fig>
          </figure>
        </div>

        <div className="ledger">
          <p className="ledger__title">{craft.ledgerTitle}</p>
          <ol className="ledger__track" data-stagger>
            {craft.ledger.map((entry) => (
              <li key={entry.year} className="ledger__entry">
                <span className="ledger__year">{entry.year}</span>
                <ul>
                  {entry.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function Quote() {
  if (!site.quote) return null;
  const { quote } = site;
  return (
    <section className="quote" aria-label="From the builder">
      <div className="quote__media parallax" data-parallax="0.16" aria-hidden="true">
        <Image src={quote.imageSrc} alt="" fill sizes="100vw" />
      </div>
      <div className="quote__shade" />
      <blockquote className="quote__text" data-reveal="fade">
        <p>{quote.text}</p>
        <footer>From the listing, in the builder&apos;s words</footer>
      </blockquote>
    </section>
  );
}

export function Specs() {
  const { specs, property } = site;
  const reduction = priceReduction(property.previousPrice, property.price);
  return (
    <section className="specs light" id="details">
      <div className="container">
        <Chapter n="VI" label={specs.eyebrow} />
        <div className="specs__head">
          <Heading lines={specs.titleLines} />
          <div className="specs__price" data-reveal="up">
            <span>{property.status ?? "Offered at"}</span>
            <strong>{property.price}</strong>
            {reduction ? (
              <em>
                <s>{property.previousPrice}</s> · {reduction} below the original list price
              </em>
            ) : null}
          </div>
        </div>

        <div className="specs__grid" data-stagger>
          {specs.groups.map((group) => (
            <div key={group.title} className="specs__group">
              <h3>{group.title}</h3>
              <dl>
                {group.rows.map(([label, value]) => (
                  <div key={label} className="specs__row">
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>

        <div className="specs__foot">
          {specs.note ? <p className="specs__note">{specs.note}</p> : <span />}
          <CtaLink cta={specs.cta} className="btn btn--ink" arrow />
        </div>
      </div>
    </section>
  );
}

export function Location() {
  const { location, property } = site;
  const address = fullAddress(property);
  const query = encodeURIComponent(location.mapQuery ?? address);
  return (
    <section className="location" id="location">
      <div className="container location__inner">
        <div className="location__copy" data-reveal="up">
          <Chapter n="VII" label={location.eyebrow} />
          <Heading lines={location.titleLines} />
          <p className="body-text">{location.body}</p>
          <ul className="location__nearby">
            {location.nearby.map((place) => (
              <li key={place}>{place}</li>
            ))}
          </ul>
          <a
            className="link-arrow"
            href={`https://www.google.com/maps/search/?api=1&query=${query}`}
            target="_blank"
            rel="noreferrer"
          >
            <span>Open in Google Maps</span>
          </a>
        </div>
        <div className="location__map" data-reveal="scale">
          <iframe
            title={`Map of ${property.name}`}
            src={`https://www.google.com/maps?q=${query}&z=13&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </section>
  );
}

export function Enquire() {
  const { enquire, agent } = site;
  const initials = agent.name
    .split(" ")
    .filter((part) => part.length > 2)
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
  return (
    <section className="enquire light" id="enquire">
      <div className="container enquire__inner">
        <div className="enquire__side" data-reveal="up">
          <p className="eyebrow">{enquire.eyebrow}</p>
          <Heading lines={enquire.titleLines} />
          <p className="body-text">{enquire.body}</p>

          <article className="agent">
            <div className="agent__head">
              <div className="agent__photo">
                {agent.photoSrc ? (
                  <Image src={agent.photoSrc} alt={agent.name} fill sizes="88px" />
                ) : (
                  <span aria-hidden="true">{initials}</span>
                )}
              </div>
              <div>
                <p className="agent__role">{agent.title}</p>
                <h3 className="agent__name">{agent.name}</h3>
                <p className="agent__brokerage">
                  {agent.brokerage}
                  {agent.license ? ` · ${agent.license}` : ""}
                </p>
              </div>
            </div>
            <p className="agent__bio">{agent.bio}</p>
            <ul className="agent__points">
              {agent.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            <div className="agent__contact">
              <a className="btn btn--ink" href={telHref(agent.phone)} data-location="agent-card">
                <PhoneIcon />
                <span>{agent.phoneDisplay}</span>
              </a>
              <a className="btn btn--outline-ink" href={`mailto:${agent.email}`} data-location="agent-card">
                <MailIcon />
                <span>Email Calvin</span>
              </a>
            </div>
          </article>
        </div>

        <div className="enquire__form" data-reveal="up">
          <LeadForm formKey="showing" variant="inline" location="enquire-section" />
          <p className="enquire__alt">
            Not ready to visit?{" "}
            <a href="#enquire" data-open-lead-form="request" data-location="enquire-alt">
              Get the Owner&apos;s File instead
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const { property, agent, brand, footer } = site;
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div>
            <p className="footer__wordmark" aria-label={brand.wordmark}>
              <Lockup size="footer" />
            </p>
            <p className="footer__address">{fullAddress(property)}</p>
            <p className="footer__address">{property.neighborhood}</p>
          </div>
          <nav className="footer__nav" aria-label="Footer">
            {site.nav.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>
          <div className="footer__contact">
            <p>
              {agent.name}, {agent.brokerage}
            </p>
            <a href={telHref(agent.phone)} data-location="footer">
              {agent.phoneDisplay}
            </a>
            <a href={`mailto:${agent.email}`} data-location="footer">
              {agent.email}
            </a>
          </div>
        </div>
        <div className="footer__legal">
          {property.mlsNumber ? <p>MLS #{property.mlsNumber}</p> : null}
          {footer.disclosures.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <div className="footer__bottom">
          <p>
            © {new Date().getFullYear()} {property.name}
          </p>
          {brand.credit ? (
            <a href={brand.credit.href} target="_blank" rel="noreferrer">
              {brand.credit.label}
            </a>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
