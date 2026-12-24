"use client";

import { useEffect, useState } from "react";

/*
 * Keeps every page in sync.
 *  - "baselead:data-changed" fires when the database changes (Supabase Realtime, see LiveUpdates)
 *    or when this tab saves something (emitDataChanged).
 *  - Other open BaseLead tabs/windows hear it through a BroadcastChannel.
 *  - Coming back to a tab after a while also refreshes.
 * Pages add the returned number to their loading effect so they reload quietly.
 */

const EVENT = "baselead:data-changed";
const CHANNEL = "baselead-data";

let channel: BroadcastChannel | null = null;
function getChannel() {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") return null;
  if (!channel) {
    channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = () => window.dispatchEvent(new CustomEvent(EVENT, { detail: { remote: true } }));
  }
  return channel;
}

/** Call after saving something so every page and every open tab refreshes. */
export function emitDataChanged() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { remote: false } }));
  try {
    getChannel()?.postMessage({ at: Date.now() });
  } catch {
    // ignore
  }
}

/** A number that goes up whenever the page should reload its data. */
export function useDataVersion(options: { onFocusAfterMs?: number } = {}) {
  const [version, setVersion] = useState(0);
  const focusAfter = options.onFocusAfterMs ?? 60000;

  useEffect(() => {
    getChannel();
    let last = Date.now();
    let timer: number | null = null;

    // Many changes at once (e.g. saving 20 leads) → one refresh.
    const bump = () => {
      if (timer) return;
      timer = window.setTimeout(() => {
        timer = null;
        last = Date.now();
        setVersion((value) => value + 1);
      }, 800);
    };
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - last > focusAfter) bump();
    };

    window.addEventListener(EVENT, bump);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener(EVENT, bump);
      document.removeEventListener("visibilitychange", onVisible);
      if (timer) window.clearTimeout(timer);
    };
  }, [focusAfter]);

  return version;
}
