"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

type Preference = "granted" | "denied";
type MetaQueue = (...args: unknown[]) => void;
type TrackingWindow = Window & {
  dataLayer?: Record<string, unknown>[];
  onsiteMetaMarketingGranted?: boolean;
  fbq?: MetaQueue;
  _fbq?: MetaQueue;
  __osbMeta?: { id: string; q: MetaQueue; path: string | null };
};
const key = "onsite_meta_marketing_v1";
const pixelId = "1709813720843420";
function readPreference(): Preference | null {
  try {
    const choice = window.localStorage.getItem(key);
    return choice === "granted" || choice === "denied" ? choice : null;
  } catch { return null; }
}
function applyPreference(choice: Preference | null) {
  const w = window as TrackingWindow;
  const allowed = choice === "granted";
  const previous = w.onsiteMetaMarketingGranted === true;
  w.onsiteMetaMarketingGranted = allowed;
  const owned = w.__osbMeta;
  if (owned?.id === pixelId && owned.q === w.fbq && w._fbq === w.fbq) {
    if (allowed && !previous) owned.q("consent", "grant");
    if (!allowed && previous) {
      owned.q("consent", "revoke");
      owned.path = null;
    }
  }
  if (allowed && !previous) {
    (w.dataLayer ??= []).push({ event: "onsite_meta_consent_granted" });
  }
  if (!allowed && previous) {
    for (const name of ["_fbp", "_fbc"]) {
      document.cookie = name + "=; Max-Age=0; Path=/; SameSite=Lax; Secure";
      document.cookie = name + "=; Max-Age=0; Path=/; Domain=onsitebuild.co.nz; SameSite=Lax; Secure";
    }
  }
}
export function MetaMarketingPreferences() {
  const [preference, setPreference] = useState<Preference | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const initial = readPreference();
    applyPreference(initial);
    // This initializes from a browser-only persisted user choice.
    setPreference(initial);
    setOpen(initial === null);
    setReady(true);
    function onStorage(ev: StorageEvent) {
      if (ev.key !== key && ev.key !== null) return;
      const next = readPreference();
      applyPreference(next);
      setPreference(next);
      setOpen(next === null);
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  function choose(choice: Preference) {
    applyPreference(choice);
    try { window.localStorage.setItem(key, choice); } catch { /* session-only choice */ }
    setPreference(choice);
    setOpen(false);
  }
  if (!ready) return null;
  const buttonStyle = { padding: "9px 14px", borderRadius: 5, border: "1px solid #333", background: "#fff", color: "#202020", cursor: "pointer", fontSize: 13, fontWeight: 600 } as const;
  return (
    <aside aria-label="Meta advertising preferences" style={{ position: "fixed", bottom: 12, left: 12, zIndex: 90, maxWidth: "calc(100vw - 24px)", fontFamily: "var(--font-manrope), sans-serif" }}>
      {open ? <section aria-label="Optional advertising tracking" style={{ maxWidth: 350, background: "#fff", color: "#202020", border: "1px solid #d4d4d4", borderRadius: 8, padding: 15, boxShadow: "0 4px 18px #0002" }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 7px" }}>Optional advertising tracking</h2>
        <p style={{ fontSize: 13, lineHeight: 1.45, margin: "0 0 11px" }}>Allow Meta to measure website visits, phone taps and successful enquiries for Facebook and Instagram advertising. This is optional and does not affect your ability to contact us. See our <Link href="/privacy-policy" style={{ textDecoration: "underline" }}>Privacy Policy</Link>.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <button type="button" style={buttonStyle} onClick={() => choose("denied")}>Do not allow</button>
          <button type="button" style={buttonStyle} onClick={() => choose("granted")}>Allow Meta tracking</button>
          {preference !== null && <button type="button" style={{ ...buttonStyle, borderColor: "transparent", fontWeight: 400 }} onClick={() => setOpen(false)}>Close</button>}
        </div>
      </section> : <button type="button" aria-expanded={open} style={{ ...buttonStyle, boxShadow: "0 2px 8px #0002", fontSize: 11 }} onClick={() => setOpen(true)}>Advertising preferences</button>}
    </aside>
  );
}
