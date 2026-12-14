"use client";

import { useEffect, useRef, useState } from "react";

type Connection = { saveData?: boolean; effectiveType?: string };

// AV1 Main profile, level 4.0, 8-bit: covers both the 1080p and phone cuts.
const AV1 = 'video/mp4; codecs="av01.0.08M.08"';

/**
 * Silent loop behind the hero. The twilight photo stays the LCP image: the
 * video is only requested once the page has loaded and gone idle, then fades
 * in over the photo when it is actually playing, so there is never a blank or
 * stuttering frame. The loop opens and closes on that same photo, which makes
 * both the fade-in and the loop point invisible.
 *
 * Browsers that decode AV1 get the AV1 files (sharper at a smaller size:
 * 2.5 MB desktop, 0.9 MB phone); the rest get H.264 (4.0 MB / 1.6 MB).
 * Phones get a portrait cut. Reduced-motion, data-saver and 2G/3G
 * visitors keep the photo. It pauses whenever the hero is off screen or the
 * tab is hidden, so it never costs battery behind the rest of the page.
 *
 * With an intro (the zoom from the whole U.S. down to the house), the intro
 * plays once per visit first. It ends on the loop's opening frame, and the
 * loop is loaded underneath (from 3 s in, so the two downloads never
 * overlap), so the hand-over is invisible.
 */
type Sources = { src?: string; srcMobile?: string; srcAv1?: string; srcMobileAv1?: string };

const INTRO_SEEN = "hero-intro-seen";

export default function HeroVideo({
  src,
  srcMobile,
  srcAv1,
  srcMobileAv1,
  intro,
}: {
  src: string;
  srcMobile?: string;
  srcAv1?: string;
  srcMobileAv1?: string;
  intro?: Sources;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const introRef = useRef<HTMLVideoElement>(null);
  const [source, setSource] = useState<string | null>(null);
  const [introSource, setIntroSource] = useState<string | null>(null);
  const [introDone, setIntroDone] = useState(false);
  // While the intro plays, the loop waits; it starts loading 3 s in, so the two never compete for bandwidth.
  const loopLoading = useRef(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    const slow = connection?.saveData || /(^|-)(2g|3g)$/.test(connection?.effectiveType ?? "");
    if (reduced || slow) return;

    const phone = window.matchMedia("(max-width: 767px), (orientation: portrait) and (max-width: 1024px)").matches;
    const av1 = document.createElement("video").canPlayType(AV1) !== "";
    const choose = (o: Sources) =>
      phone && o.srcMobile ? (av1 && o.srcMobileAv1) || o.srcMobile : (av1 && o.srcAv1) || o.src;
    let seen = false;
    try {
      seen = sessionStorage.getItem(INTRO_SEEN) === "1";
    } catch {}
    const pick = () => {
      const i = intro && !seen ? choose(intro) : undefined;
      if (i) setIntroSource(i);
      else setIntroDone(true);
      setSource(choose({ src, srcMobile, srcAv1, srcMobileAv1 }) ?? src);
    };

    let idle: number | undefined;
    const schedule = () => {
      idle = window.requestIdleCallback?.(pick, { timeout: 2000 }) ?? window.setTimeout(pick, 400);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });

    return () => {
      window.removeEventListener("load", schedule);
      if (idle !== undefined) {
        window.cancelIdleCallback?.(idle);
        window.clearTimeout(idle);
      }
    };
  }, [src, srcMobile, srcAv1, srcMobileAv1, intro]);

  useEffect(() => {
    const video = introDone ? ref.current : (introRef.current ?? ref.current);
    if (!video) return;
    let onScreen = true;
    const sync = () => {
      if (onScreen && !document.hidden) video.play().catch(() => {});
      else video.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    observer.observe(video);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [source, introSource, introDone]);

  if (!source) return null;

  const finishIntro = () => {
    try {
      sessionStorage.setItem(INTRO_SEEN, "1");
    } catch {}
    const loop = ref.current;
    if (!loop) return setIntroDone(true);
    loop.currentTime = 0;
    loop.play().catch(() => setIntroDone(true));
  };

  return (
    <>
      <video
        ref={ref}
        className="hero__video"
        src={source}
        autoPlay={!introSource}
        muted
        loop
        playsInline
        preload={introSource ? "none" : "auto"}
        disablePictureInPicture
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={(e) => {
          e.currentTarget.classList.add("is-playing");
          // The intro holds its last frame on top until the loop has faded in under it.
          if (introSource && !introDone) window.setTimeout(() => setIntroDone(true), 1500);
        }}
      />
      {introSource && !introDone ? (
        <video
          ref={introRef}
          className="hero__video hero__video--intro"
          src={introSource}
          autoPlay
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={(e) => e.currentTarget.classList.add("is-playing")}
          onTimeUpdate={(e) => {
            const loop = ref.current;
            if (loopLoading.current || !loop || e.currentTarget.currentTime < 3) return;
            loopLoading.current = true;
            loop.preload = "auto";
            loop.load();
          }}
          onEnded={finishIntro}
          onError={finishIntro}
        />
      ) : null}
    </>
  );
}
