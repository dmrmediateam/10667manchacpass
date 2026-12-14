import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { site } from "@/site.config";
import { FloorPlanDrawing } from "@/components/FloorPlan";

/* Print layout of the floor plan, one landscape page. scripts/build-floor-plan-pdf.sh
   prints it to public/files/ for the Owner's File download. Not linked or indexed. */

export const metadata: Metadata = {
  title: `Floor plan · ${site.property.name}`,
  robots: { index: false, follow: false },
};

export default function FloorPlanPrint() {
  const plan = site.floorPlan;
  if (!plan) notFound();
  const colors = Object.fromEntries(plan.wings.map((w) => [w.id, w.color]));
  const [main, ...rest] = plan.levels;
  return (
    <main className="fp-print light">
      <header className="fp-print__head">
        <div>
          <p className="eyebrow">Floor plan</p>
          <h1>{site.property.name}</h1>
          <p>
            {site.property.city}, {site.property.region} · {site.property.beds} bedrooms · {site.property.baths} full and{" "}
            {site.property.halfBaths} half baths · {site.property.sqft.toLocaleString("en-US")} sq ft living
          </p>
        </div>
        <ul className="fp-print__legend">
          {plan.wings.map((w) => (
            <li key={w.id} style={{ "--wing": w.color } as React.CSSProperties}>
              <span className="fp__swatch" />
              {w.name}
            </li>
          ))}
        </ul>
      </header>
      <div className="fp-print__levels">
        <section className="fp-print__main">
          <h2>{main.label}</h2>
          <FloorPlanDrawing level={main} colors={colors} showSizes />
        </section>
        {rest.map((level) => (
          <section key={level.label} className="fp-print__upper">
            <h2>{level.label}</h2>
            <FloorPlanDrawing level={level} colors={colors} showSizes />
          </section>
        ))}
      </div>
      <footer className="fp-print__foot">
        <p>{plan.note}</p>
        <p>
          {site.agent.name}, {site.agent.brokerage} · {site.agent.phoneDisplay} · {site.siteUrl.replace(/^https?:\/\//, "")}
        </p>
      </footer>
    </main>
  );
}
