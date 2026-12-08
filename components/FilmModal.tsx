"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/site.config";
import { trackEvent } from "@/lib/analytics";
import { telHref } from "@/lib/format";

/* ==========================================================================
   The property film, in a full-screen player.

   Anything with data-open-film opens it. The file is only requested when the
   player opens, so the 20 MB film never slows the first paint on an ad click.
   When the film ends, the player turns into a booking card: the moment after
   ninety seconds of the estate is the warmest a visitor will be.
   ========================================================================== */

export default function FilmModal() {
  const film = site.film;
  const [open, setOpen] = useState<string | null>(null);
  const [ended, setEnded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const started = useRef(false);

  const close = useCallback(() => {
    setOpen(null);
    setEnded(false);
    started.current = false;
  }, []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const trigger = (event.target as Element | null)?.closest?.<HTMLElement>("[data-open-film]");
      if (!trigger) return;
      event.preventDefault();
      setEnded(false);
      setOpen(trigger.dataset.openFilm || "page");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (!open) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    document.documentElement.classList.add("has-modal");
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.documentElement.classList.remove("has-modal");
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  if (!film || !open) return null;

  const book = () => {
    close();
    window.setTimeout(
      () =>
        window.dispatchEvent(
          new CustomEvent("open-lead-form", { detail: { form: film.endCta.form ?? "showing", location: "film-end" } }),
        ),
      120,
    );
  };

  return (
    <div className="film-modal" role="dialog" aria-modal="true" aria-label="Property film">
      <button type="button" className="film-modal__backdrop" aria-label="Close film" onClick={close} />
      <div className="film-modal__frame">
        <video
          ref={videoRef}
          className="film-modal__video"
          src={film.src}
          poster={film.poster}
          controls
          autoPlay
          playsInline
          preload="auto"
          onPlay={() => {
            if (started.current) return;
            started.current = true;
            trackEvent("video_play", { location: open });
          }}
          onEnded={() => {
            setEnded(true);
            trackEvent("video_complete", { location: open });
          }}
        />
        {ended ? (
          <div className="film-modal__end">
            <p className="eyebrow">{site.property.status ?? "Offered at"} · {site.property.price}</p>
            <p className="film-modal__end-title">See it for yourself</p>
            <p className="film-modal__end-body">
              Calvin can walk you through the house and the grounds this week, in person or by live video.
            </p>
            <div className="film-modal__end-actions">
              <button type="button" className="btn btn--accent btn--large" onClick={book}>
                {film.endCta.label}
              </button>
              <a className="btn btn--line btn--large" href={telHref(site.agent.phone)} data-location="film-end">
                Call {site.agent.phoneDisplay}
              </a>
            </div>
            <button
              type="button"
              className="film-modal__replay"
              onClick={() => {
                setEnded(false);
                videoRef.current?.play();
              }}
            >
              Watch again
            </button>
          </div>
        ) : null}
        <button type="button" className="film-modal__close" aria-label="Close film" onClick={close}>
          <span />
          <span />
        </button>
      </div>
    </div>
  );
}
