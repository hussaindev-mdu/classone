import Script from "next/script";
import { siteConfig } from "@/lib/site-config";

/** Google Analytics 4. Renders nothing until siteConfig.seo.googleAnalyticsId is set. */
export function Analytics() {
  const id = siteConfig.seo.googleAnalyticsId;
  if (!id) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`} strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(id)});`}
      </Script>
    </>
  );
}
