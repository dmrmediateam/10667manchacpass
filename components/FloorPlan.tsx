"use client";

import { useState } from "react";
import { site } from "@/site.config";
import { trackEvent } from "@/lib/analytics";
import { CtaLink } from "@/components/ui";
import type { FloorPlanLevel, FloorPlanRoom } from "@/lib/types";

/* ==========================================================================
   The interactive floor plan: a schematic redrawn from the builder's plans,
   colour-coded by wing. Hover or tap a room (or a wing in the legend) to
   light up its wing and read its size. Content lives in site.config.ts
   (floorPlan). FloorPlanDrawing is also used by the printable page.
   ========================================================================== */

/** SVG units per foot. */
const S = 10;
const PAD = 14;

/** Split a label into at most two lines so it fits the room's width. */
function lines(name: string, maxChars: number): string[] {
  if (name.length <= maxChars) return [name];
  const words = name.split(" ");
  let best = [name];
  let bestScore = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" ");
    const b = words.slice(i).join(" ");
    const score = Math.max(a.length, b.length);
    if (score < bestScore) {
      bestScore = score;
      best = [a, b];
    }
  }
  return best;
}

function RoomLabel({ room, showSize }: { room: FloorPlanRoom; showSize: boolean }) {
  const w = room.w * S;
  const h = room.h * S;
  const fs = Math.max(13, Math.min(20, Math.min(w, h) / 4));
  const text = lines(room.name, Math.floor((w - 8) / (fs * 0.58)));
  const size = showSize && room.size && h > 60 && room.size.length * fs * 0.5 < w ? room.size : null;
  const total = text.length + (size ? 1 : 0);
  const cx = (room.x + room.w / 2) * S;
  const top = (room.y + room.h / 2) * S - ((total - 1) * fs * 1.15) / 2;
  return (
    <text className="fp__label" x={cx} y={top} textAnchor="middle" dominantBaseline="middle" fontSize={fs}>
      {text.map((t, i) => (
        <tspan key={t} x={cx} dy={i === 0 ? 0 : fs * 1.15}>
          {t}
        </tspan>
      ))}
      {size ? (
        <tspan className="fp__size" x={cx} dy={fs * 1.15} fontSize={fs * 0.78}>
          {size}
        </tspan>
      ) : null}
    </text>
  );
}

export function FloorPlanDrawing({
  level,
  colors,
  activeWing = null,
  activeRoom = null,
  showSizes = false,
  onRoom,
}: {
  level: FloorPlanLevel;
  colors: Record<string, string>;
  activeWing?: string | null;
  activeRoom?: string | null;
  showSizes?: boolean;
  onRoom?: (room: FloorPlanRoom, how: "hover" | "click") => void;
}) {
  const vw = level.width * S + PAD * 2;
  const vh = level.depth * S + PAD * 2;
  return (
    <svg
      viewBox={`${-PAD} ${-PAD} ${vw} ${vh}`}
      className="fp__svg"
      role="group"
      aria-label={`${level.label} floor plan`}
    >
      {level.rooms.map((room) => {
        const dim = activeWing && room.wing !== activeWing;
        const cls = [
          "fp__room",
          room.water ? "is-water" : "",
          room.added ? "is-added" : "",
          dim ? "is-dim" : "",
          activeRoom === room.name ? "is-active" : "",
        ]
          .filter(Boolean)
          .join(" ");
        const interactive = !!onRoom;
        return (
          <g
            key={room.name}
            className={cls}
            style={{ "--wing": colors[room.wing] } as React.CSSProperties}
            {...(interactive
              ? {
                  role: "button",
                  tabIndex: 0,
                  "aria-label": `${room.name}${room.size ? `, ${room.size}` : ""}`,
                  onMouseEnter: () => onRoom(room, "hover"),
                  onFocus: () => onRoom(room, "hover"),
                  onClick: () => onRoom(room, "click"),
                  onKeyDown: (e: React.KeyboardEvent) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onRoom(room, "click");
                    }
                  },
                }
              : {})}
          >
            <rect x={room.x * S} y={room.y * S} width={room.w * S} height={room.h * S} />
            {room.quiet ? null : <RoomLabel room={room} showSize={showSizes} />}
          </g>
        );
      })}
      {level.marks?.map((m) => (
        <text key={m.text} className="fp__mark" x={m.x * S} y={m.y * S} textAnchor="middle">
          {m.text}
        </text>
      ))}
    </svg>
  );
}

export default function FloorPlan() {
  const plan = site.floorPlan;
  const [levelIdx, setLevelIdx] = useState(0);
  const [wing, setWing] = useState<string | null>(null);
  const [room, setRoom] = useState<FloorPlanRoom | null>(null);
  if (!plan) return null;

  const colors = Object.fromEntries(plan.wings.map((w) => [w.id, w.color]));
  const level = plan.levels[levelIdx];
  const activeWing = plan.wings.find((w) => w.id === (room?.wing ?? wing)) ?? null;

  const pickRoom = (r: FloorPlanRoom, how: "hover" | "click") => {
    setRoom(r);
    setWing(r.wing);
    if (how === "click") trackEvent("floorplan_select", { room: r.name });
  };
  const pickWing = (id: string, how: "hover" | "click") => {
    setRoom(null);
    setWing(how === "click" && wing === id && !room ? null : id);
    if (how === "click") trackEvent("floorplan_select", { wing: id });
  };
  const pickLevel = (i: number) => {
    setLevelIdx(i);
    setRoom(null);
    setWing(null);
    trackEvent("floorplan_select", { level: plan.levels[i].label });
  };

  return (
    <figure className="fp" data-reveal="fade">
      <div className="fp__stage" onMouseLeave={() => setRoom(null)}>
        <div className="fp__tabs" role="tablist" aria-label="Floors">
          {plan.levels.map((l, i) => (
            <button
              key={l.label}
              type="button"
              role="tab"
              aria-selected={levelIdx === i}
              className={levelIdx === i ? "is-active" : ""}
              onClick={() => pickLevel(i)}
            >
              {l.label}
            </button>
          ))}
        </div>
        <div className={`fp__canvas fp__canvas--${levelIdx}`}>
          <FloorPlanDrawing
            level={level}
            colors={colors}
            activeWing={activeWing?.id ?? null}
            activeRoom={room?.name ?? null}
            onRoom={pickRoom}
          />
        </div>
      </div>

      <div className="fp__side">
        <ul className="fp__legend">
          {plan.wings.map((w) => (
            <li key={w.id}>
              <button
                type="button"
                aria-pressed={activeWing?.id === w.id}
                className={activeWing?.id === w.id ? "is-active" : ""}
                style={{ "--wing": w.color } as React.CSSProperties}
                onMouseEnter={() => pickWing(w.id, "hover")}
                onClick={() => pickWing(w.id, "click")}
              >
                <span className="fp__swatch" aria-hidden="true" />
                {w.name}
              </button>
            </li>
          ))}
        </ul>

        <div className="fp__panel" aria-live="polite">
          {room ? (
            <>
              <p className="fp__kicker" style={{ "--wing": colors[room.wing] } as React.CSSProperties}>
                {activeWing?.name}
              </p>
              <h3>{room.name}</h3>
              <p className="fp__dims">{room.size ?? " "}</p>
            </>
          ) : activeWing ? (
            <>
              <p className="fp__kicker" style={{ "--wing": activeWing.color } as React.CSSProperties}>
                The wing
              </p>
              <h3>{activeWing.name}</h3>
              <p>{activeWing.body}</p>
            </>
          ) : (
            <>
              <p className="fp__kicker">Tap a room</p>
              <h3>{level.label}</h3>
              <p>Pick a room on the plan, or a wing above, to see what is where.</p>
            </>
          )}
        </div>

        <CtaLink cta={plan.cta} className="btn btn--accent" arrow />
      </div>

      <figcaption className="fig">{plan.note}</figcaption>
    </figure>
  );
}
