"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Silent aerial loop behind The Land. It loads only when the section nears the
 * viewport (a phone gets the 0.8 MB cut), pauses off screen, and never plays
 * for reduced-motion or data-saver visitors, who keep the still poster.
 */
export default function LandVideo({ src, srcMobile, poster }: { src: string; srcMobile: string; poster: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [source, setSource] = useState<string | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (reduced || saveData || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSource((current) => current ?? (window.innerWidth < 768 ? srcMobile : src));
          video.current?.play().catch(() => {});
        } else {
          video.current?.pause();
        }
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [src, srcMobile]);

  return (
    <div ref={wrap} className="land__video" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} alt="" className="land__poster" loading="lazy" />
      {source ? (
        <video
          ref={video}
          src={source}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          onPlaying={(e) => e.currentTarget.classList.add("is-playing")}
        />
      ) : null}
    </div>
  );
}
