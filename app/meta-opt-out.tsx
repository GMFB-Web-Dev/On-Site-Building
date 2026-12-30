"use client";

import { useEffect, useState } from "react";
import styles from "./legal.module.css";

// Also read before GTM loads in layout.tsx. Never store an advertising grant.
const key = "onsite:meta:optout";
type Status = "loading" | "default" | "off" | "unavailable" | "temporary";

export function MetaOptOut() {
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    const refresh = () => {
      try {
        setStatus(window.localStorage.getItem(key) !== null ? "off" : "default");
      } catch {
        setStatus("unavailable");
      }
    };
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);

  function changePreference() {
    if (status === "off") {
      try {
        window.localStorage.removeItem(key);
      } catch {
        setStatus("unavailable");
        return;
      }
      // Re-evaluate the existing regional and browser rules without granting consent.
      window.location.reload();
      return;
    }
    const w = window as Window & { onsiteMetaMarketingGranted?: boolean };
    w.onsiteMetaMarketingGranted = false;
    w.dispatchEvent(new Event("onsite_meta_consent_revoked"));
    try {
      window.localStorage.setItem(key, "1");
      setStatus("off");
    } catch {
      setStatus("temporary");
    }
    try {
      for (const name of ["_fbp", "_fbc"]) {
        for (const scope of ["", "; Domain=onsitebuild.co.nz"]) {
          document.cookie = name + "=; Path=/; Max-Age=0; SameSite=Lax; Secure" + scope;
        }
      }
    } catch {
      // Cookie access may be blocked separately from local storage.
    }
  }

  return (
    <div className={styles.preference}>
      <p role="status">
        {status === "off" && "You have opted out of Meta Pixel tracking in this browser."}
        {status === "default" && "No opt-out is saved here. Your browser’s privacy signals still apply."}
        {status === "unavailable" && "We can’t access your browser storage. The Pixel stays off while storage is unavailable."}
        {status === "temporary" && "Tracking has stopped on this page. Your browser could not save the choice for future visits."}
      </p>
      {(status === "off" || status === "default" || status === "temporary") && (
        <button type="button" onClick={changePreference}>
          {status === "off" ? "Remove my Meta opt-out" : "Opt out of Meta tracking"}
        </button>
      )}
      <noscript>The Meta Pixel does not run without JavaScript.</noscript>
    </div>
  );
}
