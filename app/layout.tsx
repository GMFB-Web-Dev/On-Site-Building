import type { Metadata } from "next";
import Script from "next/script";
import { Manrope, Montserrat } from "next/font/google";
import "./globals.css";
import { SITE_NAME, SITE_URL, siteStructuredData } from "./seo";
import { JsonLd } from "./seo-components";

const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  applicationName: SITE_NAME,
  category: "Construction",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  icons: {
    icon: [{ url: "/favicon.ico", type: "image/x-icon" }],
    shortcut: "/favicon.ico",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-NZ" className={`${montserrat.variable} ${manrope.variable}`}>
      <body>
        <a className="skip-link" href="#main-content">Skip to main content</a>
        <JsonLd scriptKey="site-schema" data={siteStructuredData} />
        {children}
        <Script id="onsite-tag-manager" strategy="afterInteractive">{`
          (function(w, d) {
            if (!['onsitebuild.co.nz', 'www.onsitebuild.co.nz'].includes(w.location.hostname)) return;
            if (d.querySelector('script[src*="gtm.js?id=GTM-NQCNX9N7"]')) return;
            // Honour the site opt-out before GTM can initialise, including in restored tabs.
            function checkMetaOptOut() {
              try {
                if (w.localStorage.getItem('onsite:meta:optout') === null) return;
              } catch {
                // If the preference cannot be read, keep the Pixel off.
              }
              w.onsiteMetaMarketingGranted = false;
              w.dispatchEvent(new Event('onsite_meta_consent_revoked'));
            }
            checkMetaOptOut();
            w.addEventListener('pageshow', checkMetaOptOut);
            w.addEventListener('storage', checkMetaOptOut);
            var queue = w.dataLayer = w.dataLayer || [];
            queue.push({'gtm.start': Date.now(), event: 'gtm.js'});
            var script = d.createElement('script');
            script.async = true;
            script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-NQCNX9N7';
            d.head.appendChild(script);
            d.addEventListener('click', function(e) {
              if (!(e.target instanceof Element)) return;
              var link = e.target.closest('a[href^="tel:"]');
              if (link && link.getAttribute('href').replace(/[^0-9]/g, '') === '6421715196') {
                queue.push({event: 'onsite_phone_click', page_path: w.location.pathname});
              }
            }, true);
          })(window, document);
        `}</Script>
      </body>
    </html>
  );
}
