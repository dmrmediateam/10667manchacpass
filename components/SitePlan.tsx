"use client";

import Image from "next/image";
import { useState } from "react";
import { site } from "@/site.config";
import { trackEvent } from "@/lib/analytics";
import { CtaLink } from "@/components/ui";

/* ==========================================================================
   Fig. 02, the interactive site plan. Each numbered area (the cul-de-sac,
   the house, the back lawn, the woods beyond) is a hover / tap target that
   lights up on the drawing and in the legend, and swaps the detail panel
   below: a photograph, a line of copy and a form CTA for that part of the
   land. Content lives in site.config.ts (land.plan.details).
   ========================================================================== */

/** Hit areas on the 1100×300 drawing, one per numbered area. */
const ZONES = [
  { x: -20, y: 222, w: 128, h: 90 },
  { x: 110, y: 104, w: 200, h: 146 },
  { x: 312, y: 40, w: 648, h: 222 },
  { x: 964, y: 16, w: 132, h: 268 },
];

const MARKERS: [number, number][] = [
  [34, 262],
  [210, 128],
  [600, 150],
  [1030, 150],
];

export default function SitePlan() {
  const plan = site.land?.plan;
  const [active, setActive] = useState(1);
  if (!plan) return null;
  const legend = [plan.front, plan.house, plan.rear, plan.beyond];
  const details = plan.details;
  const detail = details?.[active];

  const select = (i: number, how: "hover" | "click") => {
    if (i === active) return;
    setActive(i);
    if (how === "click") trackEvent("siteplan_select", { area: legend[i] });
  };

  return (
    <figure className="siteplan" data-reveal="fade">
      <p className="siteplan__hint" aria-hidden="true">
        Tap a number to explore
      </p>
      <svg viewBox="0 0 1100 300" className="siteplan__svg" role="group" aria-label="Site plan of the five-acre lot">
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

        {/* Interactive areas, each with its numbered marker */}
        {ZONES.map((z, i) => (
          <g
            key={i}
            className={`siteplan__zone${active === i ? " is-active" : ""}`}
            role="button"
            tabIndex={0}
            aria-label={`${i + 1}. ${legend[i]}`}
            aria-pressed={active === i}
            onMouseEnter={() => select(i, "hover")}
            onFocus={() => select(i, "hover")}
            onClick={() => select(i, "click")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                select(i, "click");
              }
            }}
          >
            <rect className="siteplan__hit" x={z.x} y={z.y} width={z.w} height={z.h} rx="4" />
            <g className="siteplan__marker" transform={`translate(${MARKERS[i][0]} ${MARKERS[i][1]})`}>
              <circle className="siteplan__pulse" r="15" />
              <circle className="siteplan__dot" r="15" />
              <text y="5" textAnchor="middle">
                {i + 1}
              </text>
            </g>
          </g>
        ))}

        <g className="siteplan__north" transform="translate(560 286)">
          <text textAnchor="middle">5 ACRES · LARGEST LOT IN THE LANDING</text>
        </g>
      </svg>

      <ol className="siteplan__legend">
        {legend.map((item, i) => (
          <li key={item}>
            <button
              type="button"
              className={active === i ? "is-active" : ""}
              aria-pressed={active === i}
              onMouseEnter={() => select(i, "hover")}
              onClick={() => select(i, "click")}
            >
              <span>{i + 1}</span>
              {item}
            </button>
          </li>
        ))}
      </ol>

      {detail ? (
        <div className="siteplan__panel" key={active} aria-live="polite">
          <div className="siteplan__photo">
            <Image src={detail.src} alt={detail.title} fill sizes="(max-width: 900px) 100vw, 360px" />
          </div>
          <div className="siteplan__copy">
            <p className="siteplan__n">
              Area {String(active + 1).padStart(2, "0")} of {String(legend.length).padStart(2, "0")}
            </p>
            <h3>{detail.title}</h3>
            <p>{detail.body}</p>
            {detail.cta ? <CtaLink cta={detail.cta} className="link-arrow" arrow /> : null}
          </div>
        </div>
      ) : null}

      <figcaption className="fig">
        <span>Fig. 02</span>
        {plan.note}
      </figcaption>
    </figure>
  );
}
