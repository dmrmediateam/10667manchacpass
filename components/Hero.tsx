import Image from "next/image";
import { site } from "@/site.config";
import { bathsLabel } from "@/lib/format";
import { CtaLink } from "@/components/ui";
import HeroVideo from "@/components/HeroVideo";

/** The request form's first question, answerable with one tap from the hero. */
function quickStart() {
  const { heroCard, forms } = site;
  if (!heroCard) return null;
  const question = forms.request.questions.find((q) => q.name === heroCard.question);
  if (!question || question.kind !== "choice") return null;
  return { card: heroCard, question };
}

export function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 5.5v13l10.5-6.5L8 5.5Z" fill="currentColor" />
    </svg>
  );
}

function HeroCard({ className = "" }: { className?: string }) {
  const qs = quickStart();
  const { property, forms } = site;
  if (!qs) return null;
  // Same step count as the form it opens, so the card reads as step one of it.
  const steps = forms.request.questions.length + 2;
  return (
    <aside className={`hero-card ${className}`} aria-label={qs.card.eyebrow}>
      <div className="hero-card__top">
        <p className="hero-card__eyebrow">{qs.card.eyebrow}</p>
        <p className="hero-card__step">1 / {steps}</p>
      </div>
      <div className="hero-card__bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${1 / steps})` }} />
      </div>
      <p className="hero-card__title">{qs.card.title}</p>
      <p className="hero-card__question">{qs.question.question}</p>
      <div className="hero-card__options">
        {qs.question.options.map((option) => (
          <a
            key={option.label}
            href="#enquire"
            className="hero-card__option"
            data-open-lead-form="request"
            data-answer={`${qs.question.name}=${option.label}`}
            data-location="hero-card"
          >
            <span>{option.label}</span>
            <i aria-hidden="true" />
          </a>
        ))}
      </div>
      <div className="hero-card__foot">
        <span>{qs.card.body}</span>
        <span className="hero-card__price">
          {property.price}
        </span>
      </div>
    </aside>
  );
}

export default function Hero() {
  const { hero, property, film } = site;
  const [primary] = hero.ctas;

  const facts = [
    { value: "5", label: "Acres" },
    { value: String(property.beds), label: "Bedrooms" },
    { value: bathsLabel(property), label: "Baths" },
    { value: property.sqftDisplay ?? property.sqft.toLocaleString("en-US"), label: "Living sq ft" },
    { value: String(property.yearBuilt), label: "Built, one owner" },
  ];

  return (
    <>
      <section className="hero" id="top">
        <div className="hero__media" aria-hidden="true">
          <Image src={hero.imageSrc} alt="" fill priority sizes="100vw" className="hero__image" />
          {hero.videoSrc ? (
            <HeroVideo
              src={hero.videoSrc}
              srcMobile={hero.videoSrcMobile}
              srcAv1={hero.videoSrcAv1}
              srcMobileAv1={hero.videoSrcMobileAv1}
              intro={hero.intro}
            />
          ) : null}
        </div>
        <div className="hero__shade" />

        <div className="hero__layout">
          <div className="hero__copy">
            <p className="hero__eyebrow hero-in" style={{ ["--i" as string]: 0 }}>
              <span>{hero.eyebrow}</span>
            </p>
            <h1 className="hero__title">
              <span className="sr-only">{property.street}, {property.city}: </span>
              {hero.titleLines.map((line, i) => (
                <span key={i} className="hero__title-mask">
                  <span
                    className={`hero__title-line hero-rise${line.italic ? " is-italic" : ""}`}
                    style={{ ["--i" as string]: i + 1 }}
                  >
                    {line.text}
                  </span>
                </span>
              ))}
            </h1>
            <p className="hero__lead hero-in" style={{ ["--i" as string]: 3 }}>
              {hero.lead}
            </p>
            <div className="hero__ctas hero-in" style={{ ["--i" as string]: 4 }}>
              <CtaLink cta={primary} className="btn btn--accent btn--large" arrow />
              {film ? (
                <a href="#film" className="btn btn--line btn--large hero__film" data-open-film="hero">
                  <span className="hero__film-icon">
                    <PlayIcon />
                  </span>
                  <span>Watch the film</span>
                  <span className="hero__film-time">{film.duration}</span>
                </a>
              ) : null}
            </div>
            <p className="hero__address hero-in" style={{ ["--i" as string]: 5 }}>
              {property.street} · {property.city}, {property.region} {property.postalCode}
            </p>
          </div>

          <HeroCard className="hero-card--desktop hero-in" />
        </div>
      </section>

      <div className="facts" aria-label="Key facts">
        <ul className="facts__list">
          {facts.map((fact) => (
            <li key={fact.label}>
              <strong>{fact.value}</strong>
              <span>{fact.label}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="hero-card-mobile">
        <HeroCard className="hero-card--mobile" />
      </div>
    </>
  );
}
