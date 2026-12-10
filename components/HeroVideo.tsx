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
 */
export default function HeroVideo({
  src,
  srcMobile,
  srcAv1,
  srcMobileAv1,
}: {
  src: string;
  srcMobile?: string;
  srcAv1?: string;
  srcMobileAv1?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [source, setSource] = useState<string | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    const slow = connection?.saveData || /(^|-)(2g|3g)$/.test(connection?.effectiveType ?? "");
    if (reduced || slow) return;

    const phone = window.matchMedia("(max-width: 767px), (orientation: portrait) and (max-width: 1024px)").matches;
    const av1 = document.createElement("video").canPlayType(AV1) !== "";
    const pick = () =>
      setSource(
        phone && srcMobile
          ? (av1 && srcMobileAv1) || srcMobile
          : (av1 && srcAv1) || src,
      );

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
  }, [src, srcMobile, srcAv1, srcMobileAv1]);

  useEffect(() => {
    const video = ref.current;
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
  }, [source]);

  if (!source) return null;

  return (
    <video
      ref={ref}
      className="hero__video"
      src={source}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      disablePictureInPicture
      aria-hidden="true"
      tabIndex={-1}
      onPlaying={(e) => e.currentTarget.classList.add("is-playing")}
    />
  );
}
