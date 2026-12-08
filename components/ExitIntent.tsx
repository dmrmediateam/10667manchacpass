"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

/**
 * One last offer on desktop when the pointer heads for the tab bar: the
 * Owner's File form. Once per session, never in the first 15 seconds, and
 * never for anyone who has already opened a form. Phones don't get it; there
 * is no reliable exit signal there and the sticky bar covers that case.
 */
export default function ExitIntent() {
  useEffect(() => {
    const desktop = window.matchMedia("(pointer: fine) and (min-width: 1024px)").matches;
    if (!desktop || sessionStorage.getItem("exit-intent-shown")) return;

    const armedAt = Date.now() + 15000;
    const onLeave = (event: MouseEvent) => {
      if (event.relatedTarget || event.clientY > 8 || Date.now() < armedAt) return;
      if (sessionStorage.getItem("lead-modal-seen") || document.documentElement.classList.contains("has-modal")) return;
      sessionStorage.setItem("exit-intent-shown", "1");
      document.removeEventListener("mouseout", onLeave);
      trackEvent("exit_intent");
      window.dispatchEvent(new CustomEvent("open-lead-form", { detail: { form: "request", location: "exit-intent" } }));
    };
    document.addEventListener("mouseout", onLeave);
    return () => document.removeEventListener("mouseout", onLeave);
  }, []);

  return null;
}
