"use client";

import { useEffect, useId, useRef, useState } from "react";
import { site } from "@/site.config";
import { getAttribution } from "@/lib/attribution";
import { setUserData, trackEvent } from "@/lib/analytics";
import { qualify } from "@/lib/leads/qualify";
import { telHref } from "@/lib/format";
import type { FormKey, FormQuestion } from "@/lib/types";

type Status = "idle" | "submitting" | "success" | "error";

/* ==========================================================================
   The multi-step lead form, used inline and in the modal.

   Questions first, contact details last: a visitor who has already tapped two
   easy answers is far more likely to finish than one faced with a name/email/
   phone wall up front. Each question auto-advances on tap; name, then email
   and phone, each get their own screen with a pinned Continue button.
   ========================================================================== */

function upcomingDays(count: number): string[] {
  const out: string[] = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const label =
      i === 0 ? "Today" : i === 1 ? "Tomorrow" : day.toLocaleDateString("en-US", { weekday: "short" });
    out.push(`${label} · ${day.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`);
  }
  out.push("I'm flexible");
  return out;
}

function ScheduleStep({
  question,
  value,
  onChange,
}: {
  question: Extract<FormQuestion, { kind: "schedule" }>;
  value: string;
  onChange: (value: string, complete: boolean) => void;
}) {
  // The inline tour form renders this step on the server, at build time. Work
  // the dates out in the visitor's browser so "Today" is their today, and the
  // static HTML never disagrees with the hydrated page.
  const [days, setDays] = useState<string[] | null>(null);
  useEffect(() => setDays(upcomingDays(question.days)), [question.days]);
  const [day, setDay] = useState(value.split(" — ")[0] ?? "");
  const [time, setTime] = useState(value.split(" — ")[1] ?? "");

  const pick = (nextDay: string, nextTime: string) => {
    setDay(nextDay);
    setTime(nextTime);
    onChange([nextDay, nextTime].filter(Boolean).join(" — "), Boolean(nextDay && nextTime));
  };

  return (
    <>
      <div className="lead-form__days" role="group" aria-label="Day" aria-busy={!days}>
        {(days ?? Array.from({ length: question.days + 1 }, (_, i) => `slot-${i}`)).map((d) => {
          if (!days) return <span key={d} className="lead-form__day is-placeholder" aria-hidden="true" />;
          const [top, bottom] = d.split(" · ");
          return (
            <button
              key={d}
              type="button"
              className={`lead-form__day${day === d ? " is-selected" : ""}`}
              aria-pressed={day === d}
              onClick={() => pick(d, time)}
            >
              <span>{top}</span>
              {bottom ? <strong>{bottom}</strong> : null}
            </button>
          );
        })}
      </div>
      <div className="lead-form__choices lead-form__choices--row" role="group" aria-label="Time of day">
        {question.times.map((t) => (
          <button
            key={t}
            type="button"
            className={`lead-form__choice${time === t ? " is-selected" : ""}`}
            aria-pressed={time === t}
            onClick={() => pick(day, t)}
          >
            {t}
          </button>
        ))}
      </div>
    </>
  );
}

type Contact = { name: string; email: string; phone: string; message: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** (225) 445-4152 as the visitor types; leaves anything non-US alone. */
function formatPhone(raw: string): string {
  const d = raw.replace(/\D/g, "");
  if (raw.trim().startsWith("+") && !raw.trim().startsWith("+1")) return raw;
  const n = d.length === 11 && d.startsWith("1") ? d.slice(1) : d.slice(0, 10);
  if (n.length < 4) return n;
  if (n.length < 7) return `(${n.slice(0, 3)}) ${n.slice(3)}`;
  return `(${n.slice(0, 3)}) ${n.slice(3, 6)}-${n.slice(6)}`;
}

export default function LeadForm({
  formKey,
  variant,
  location,
  onClose,
  initialAnswers,
}: {
  formKey: FormKey;
  variant: "inline" | "modal";
  location?: string;
  onClose?: () => void;
  /** Answers already given elsewhere (the hero card); the form opens past them. */
  initialAnswers?: Record<string, string>;
}) {
  const config = site.forms[formKey];
  const ids = useId();
  const questionCount = config.questions.length;
  // Questions, then name, then email + phone. One thing per screen.
  const totalSteps = questionCount + 2;
  const [firstStep] = useState(() => {
    // Skip over the leading questions that already have an answer.
    let first = 0;
    while (first < questionCount && initialAnswers?.[config.questions[first].name]) first++;
    return first;
  });
  const [step, setStep] = useState(firstStep);
  const [answers, setAnswers] = useState<Record<string, string>>(() => ({ ...initialAnswers }));
  const [scheduleComplete, setScheduleComplete] = useState(false);
  const [contact, setContact] = useState<Contact>({ name: "", email: "", phone: "", message: "" });
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const advanceTimer = useRef<number | undefined>(undefined);

  const question = config.questions[step];
  const onNameStep = step === questionCount;
  const onReachStep = step === questionCount + 1;

  const nameOk = contact.name.trim().length >= 2;
  const emailOk = EMAIL_RE.test(contact.email.trim());
  const phoneDigits = contact.phone.replace(/\D/g, "").length;
  const phoneOk = config.requirePhone ? phoneDigits >= 10 : phoneDigits === 0 || phoneDigits >= 10;

  const canContinue = question
    ? Boolean(answers[question.name]) && (question.kind !== "schedule" || scheduleComplete)
    : onNameStep
      ? nameOk
      : emailOk && phoneOk;

  useEffect(() => () => window.clearTimeout(advanceTimer.current), []);

  const goTo = (next: number) => {
    window.clearTimeout(advanceTimer.current);
    setTouched(false);
    setStep(Math.max(0, Math.min(next, totalSteps - 1)));
  };

  const advance = () => {
    trackEvent("lead_step", { form_type: formKey, step: step + 1, location });
    goTo(step + 1);
  };

  const choose = (name: string, value: string) => {
    setAnswers((a) => ({ ...a, [name]: value }));
    // A tap is an answer: move on after the selected state has registered.
    window.clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => {
      trackEvent("lead_step", { form_type: formKey, step: step + 1, location });
      setTouched(false);
      setStep((s) => Math.min(s + 1, totalSteps - 1));
    }, 280);
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Enter on an earlier step means "continue", not "send".
    if (!onReachStep) {
      if (canContinue) advance();
      else setTouched(true);
      return;
    }
    if (!canContinue) {
      setTouched(true);
      return;
    }
    const honeypot = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string, string>;
    const fields = {
      formType: formKey,
      ...answers,
      ...honeypot,
      name: contact.name.trim(),
      email: contact.email.trim(),
      phone: contact.phone.trim(),
      message: contact.message.trim(),
    };
    setStatus("submitting");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...fields,
          page: window.location.pathname + window.location.search,
          ctaLocation: location ?? "",
          attribution: getAttribution(),
        }),
      });
      if (!res.ok) throw new Error("request failed");
      setUserData({ email: fields.email, phone: fields.phone });
      const { qualified } = qualify(fields);
      trackEvent("generate_lead", {
        form_type: formKey,
        qualified,
        location,
        // Disqualified leads still count, at a fraction of the value, so bidding
        // learns which clicks become real buyers.
        value: qualified ? config.conversionValue : Math.round(config.conversionValue / 6),
        currency: "USD",
      });
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className={`lead-form lead-form--${variant} lead-form--success`} aria-live="polite">
        <div className="lead-form__success-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <p className="eyebrow">{config.eyebrow}</p>
        <h3 className="lead-form__title">{config.successTitle}</h3>
        <p className="lead-form__body">{config.successBody}</p>
        {config.downloads?.length ? (
          <div className="lead-form__downloads">
            {config.downloads.map((file) => (
              <a
                key={file.href}
                className="btn btn--accent"
                href={file.href}
                target="_blank"
                rel="noopener"
                download
                data-location="lead-download"
              >
                {file.label}
              </a>
            ))}
          </div>
        ) : null}
        <div className="lead-form__success-actions">
          <a
            className={`btn ${config.downloads?.length ? "btn--ghost" : "btn--accent"}`}
            href={telHref(site.agent.phone)}
            data-location="lead-success"
          >
            Call {site.agent.phoneDisplay}
          </a>
          {onClose ? (
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Back to the property
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  const firstName = contact.name.trim().split(/\s+/)[0];
  // The title and pitch sit on the first screen only; later screens are just the question.
  const showIntro = step === firstStep;

  return (
    <div className={`lead-form lead-form--${variant}`}>
      <div className="lead-form__head">
        <div className="lead-form__meta">
          <p className="eyebrow">{config.eyebrow}</p>
          <p className="lead-form__step-count" aria-live="polite">
            {step + 1} / {totalSteps}
          </p>
        </div>
        <div className="lead-form__progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${(step + 1) / totalSteps})` }} />
        </div>
      </div>

      <form className="lead-form__form" onSubmit={handleSubmit} noValidate>
        {/* Honeypot: hidden from people and screen readers, visible to
            DOM-walking bots. Never type="hidden": most form-fillers skip
            those, which defeats the point. Caught server-side by isSpam(). */}
        <div style={{ display: "none" }} aria-hidden="true">
          <label htmlFor={`${ids}-company`}>Company</label>
          <input id={`${ids}-company`} name="company" type="text" tabIndex={-1} autoComplete="off" />
          <label htmlFor={`${ids}-website`}>Website</label>
          <input id={`${ids}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="lead-form__step" key={step}>
          {showIntro ? (
            <div className="lead-form__intro">
              <h3 className="lead-form__title">{config.title}</h3>
              <p className="lead-form__body">{config.body}</p>
            </div>
          ) : null}

          {question ? (
            <>
              <p className="lead-form__question">{question.question}</p>
              {question.kind === "choice" ? (
                <div className="lead-form__choices" role="group" aria-label={question.question}>
                  {question.options.map((option) => (
                    <button
                      key={option.label}
                      type="button"
                      className={`lead-form__choice${answers[question.name] === option.label ? " is-selected" : ""}`}
                      aria-pressed={answers[question.name] === option.label}
                      onClick={() => choose(question.name, option.label)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              ) : (
                <ScheduleStep
                  question={question}
                  value={answers[question.name] ?? ""}
                  onChange={(value, complete) => {
                    setAnswers((a) => ({ ...a, [question.name]: value }));
                    setScheduleComplete(complete);
                  }}
                />
              )}
            </>
          ) : null}

          {onNameStep ? (
            <>
              <p className="lead-form__question">What&apos;s your name?</p>
              <label className="field">
                <span>Full name</span>
                <input
                  name="name"
                  type="text"
                  autoComplete="name"
                  autoCapitalize="words"
                  enterKeyHint="next"
                  autoFocus
                  value={contact.name}
                  onChange={(e) => setContact((c) => ({ ...c, name: e.target.value }))}
                  aria-invalid={touched && !nameOk}
                />
              </label>
              {touched && !nameOk ? <p className="lead-form__hint">Please enter your name.</p> : null}
            </>
          ) : null}

          {onReachStep ? (
            <>
              <p className="lead-form__question">
                {firstName ? `Thanks, ${firstName}. ` : ""}
                {config.contactQuestion}
              </p>
              <div className="lead-form__fields">
                <label className="field">
                  <span>Email</span>
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    enterKeyHint="next"
                    autoFocus
                    value={contact.email}
                    onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))}
                    aria-invalid={touched && !emailOk}
                  />
                </label>
                <label className="field">
                  <span>Mobile{config.requirePhone ? "" : " (optional)"}</span>
                  <input
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    enterKeyHint="send"
                    value={contact.phone}
                    onChange={(e) => setContact((c) => ({ ...c, phone: formatPhone(e.target.value) }))}
                    aria-invalid={touched && !phoneOk}
                  />
                </label>
                {config.messagePlaceholder ? (
                  <label className="field">
                    <span>Note (optional)</span>
                    <input
                      name="message"
                      type="text"
                      placeholder={config.messagePlaceholder.replace(/\s*\(optional\)$/, "")}
                      value={contact.message}
                      onChange={(e) => setContact((c) => ({ ...c, message: e.target.value }))}
                    />
                  </label>
                ) : null}
              </div>
              {touched && !emailOk ? <p className="lead-form__hint">Please check your email address.</p> : null}
              {touched && emailOk && !phoneOk ? <p className="lead-form__hint">Please enter a 10-digit phone number.</p> : null}
              {status === "error" ? (
                <p className="lead-form__error" role="alert">
                  We couldn&apos;t send that just now. Please try again, or call {site.agent.phoneDisplay}.
                </p>
              ) : null}
            </>
          ) : null}
        </div>

        {onReachStep ? (
          <p className="lead-form__fineprint">
            By submitting you agree to be contacted about this property by phone, text or email. No spam, ever.
          </p>
        ) : null}
        <div className="lead-form__actions">
          {step > 0 ? (
            <button type="button" className="lead-form__back" onClick={() => goTo(step - 1)} aria-label="Back">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ) : null}
          {onReachStep ? (
            <button type="submit" className="btn btn--accent lead-form__next" disabled={status === "submitting"}>
              {status === "submitting" ? "Sending…" : config.submitLabel}
            </button>
          ) : (
            // A submit button, so Enter / the keyboard's "Next" key continues;
            // handleSubmit only sends on the last screen.
            <button type="submit" className="btn btn--accent lead-form__next" aria-disabled={!canContinue}>
              Continue
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
