import { site } from "@/site.config";

/* ==========================================================================
   The estate's mark: a steep farmhouse gable (with the inner gable of the
   board-and-batten porch) standing over two lines of bayou water. Drawn in
   currentColor so it takes the accent on any surface. The same drawing is
   the favicon (app/icon.svg).
   ========================================================================== */

export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 24 20 7l13 17" strokeWidth="1.6" />
        <path d="M14 24l6-8 6 8" strokeWidth="1.2" />
        <path d="M5 29.5c2.5-1.8 5-1.8 7.5 0s5 1.8 7.5 0 5-1.8 7.5 0 5 1.8 7.5 0" strokeWidth="1.2" />
        <path d="M10 34c2-1.4 4-1.4 6 0s4 1.4 6 0 4-1.4 6 0" strokeWidth="1.2" opacity="0.6" />
      </g>
    </svg>
  );
}

/** Mark + wordmark + house number line, for the nav and footer. */
export function Lockup({ size = "nav" }: { size?: "nav" | "footer" }) {
  const number = site.property.street.split(" ")[0];
  return (
    <span className={`lockup lockup--${size}`}>
      <Mark className="lockup__mark" />
      <span className="lockup__text">
        <span className="lockup__name">{site.brand.wordmark}</span>
        <span className="lockup__sub">
          {number} · {site.property.city}
        </span>
      </span>
    </span>
  );
}
