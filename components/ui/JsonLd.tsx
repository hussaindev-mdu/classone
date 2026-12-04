import { siteConfig } from "@/lib/site-config";
import { allServices, cityOfficialNames, founder } from "@/lib/content";
import { absoluteUrl, ogImage, pageTitle, type PageSeo } from "@/lib/seo";

const ORG_ID = `${siteConfig.url}/#organization`;
const WEBSITE_ID = `${siteConfig.url}/#website`;

/** Renders any schema.org object as a JSON-LD script tag. */
export function JsonLdScript({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/** Site-wide structured data: the business (ProfessionalService / LocalBusiness) and the website. */
export function JsonLd() {
  const sameAs = [siteConfig.social.linkedin, siteConfig.social.instagram].filter(Boolean);
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        "@id": ORG_ID,
        name: siteConfig.name,
        alternateName: siteConfig.shortName,
        legalName: siteConfig.legalName,
        taxID: siteConfig.registration.gstin,
        identifier: { "@type": "PropertyValue", propertyID: "CIN", value: siteConfig.registration.cin },
        foundingDate: siteConfig.registration.incorporated,
        slogan: siteConfig.tagline,
        description: siteConfig.description,
        url: absoluteUrl("/"),
        logo: `${siteConfig.url}/logo.png`,
        image: `${siteConfig.url}/og-image.jpg`,
        telephone: siteConfig.phone.tel,
        email: siteConfig.email,
        address: {
          "@type": "PostalAddress",
          streetAddress: siteConfig.address.street,
          addressLocality: siteConfig.address.locality,
          addressRegion: siteConfig.address.region,
          postalCode: siteConfig.address.postalCode,
          addressCountry: siteConfig.address.country,
        },
        hasMap: siteConfig.mapUrl,
        areaServed: [
          // Every city any service lists (Chennai first), plus the state and country.
          ...Array.from(new Set(["Chennai", ...allServices.flatMap((s) => s.areas ?? [])])).map(city),
          { "@type": "State", name: "Tamil Nadu" },
          { "@type": "Country", name: "India" },
        ],
        knowsAbout: [
          "HR consulting",
          "Human resource management",
          "Recruitment and talent acquisition",
          "HR policies and employee handbooks",
          "Payroll processing",
          "Performance management systems",
          "Compensation and benefits",
          "Training and development",
          "Employee engagement",
          "Statutory compliance",
          "POSH awareness training",
          "POSH Internal Committee training",
        ],
        ...(siteConfig.hours ? { openingHours: siteConfig.hours } : {}),
        contactPoint: {
          "@type": "ContactPoint",
          telephone: siteConfig.phone.tel,
          email: siteConfig.email,
          contactType: "customer service",
          areaServed: "IN",
          availableLanguage: ["English"],
        },
        founder: {
          "@type": "Person",
          name: founder.name,
          jobTitle: founder.role,
          image: `${siteConfig.url}${founder.photo}`,
          hasCredential: founder.credentials.map((c) => ({ "@type": "EducationalOccupationalCredential", name: c })),
        },
        sameAs,
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "HR Consulting Services",
          itemListElement: allServices.map((s) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: s.name,
              description: s.description,
              url: absoluteUrl(`/services/${s.slug}`),
            },
          })),
        },
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: absoluteUrl("/"),
        name: siteConfig.name,
        inLanguage: "en-IN",
        publisher: { "@id": ORG_ID },
      },
    ],
  };
  return <JsonLdScript data={data} />;
}

/** BreadcrumbList for inner pages (helps Google show "Home › Services › …" in results). */
export function BreadcrumbJsonLd({ trail }: { trail: { label: string; href?: string }[] }) {
  return (
    <JsonLdScript
      data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: trail.map((c, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: c.label,
          ...(c.href ? { item: absoluteUrl(c.href) } : {}),
        })),
      }}
    />
  );
}

/** Service schema for an individual service page. */
/** schema.org City for a display name, with the official name as alternateName when they differ. */
const city = (name: string) => {
  const official = cityOfficialNames[name];
  return official
    ? { "@type": "City", name: official, alternateName: name }
    : { "@type": "City", name };
};

export function ServiceJsonLd({
  name,
  description,
  slug,
  areas,
}: {
  name: string;
  description: string;
  slug: string;
  areas?: string[];
}) {
  return (
    <JsonLdScript
      data={{
        "@context": "https://schema.org",
        "@type": "Service",
        name,
        serviceType: name,
        description,
        url: absoluteUrl(`/services/${slug}`),
        provider: { "@id": ORG_ID },
        areaServed: [...(areas?.length ? areas : ["Chennai"]).map(city), { "@type": "Country", name: "India" }],
        audience: { "@type": "BusinessAudience", name: "Startups, SMEs and established organisations" },
      }}
    />
  );
}

/** FAQPage schema. Only pass questions whose answers are final (no placeholders). */
export function FaqJsonLd({ faqs }: { faqs: { q: string; a: string }[] }) {
  return (
    <JsonLdScript
      data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      }}
    />
  );
}

/**
 * WebPage schema for one page, tied to the site-wide WebSite and organisation
 * nodes by @id. Uses the same inputs as pageMetadata() so they always match.
 */
export function WebPageJsonLd({
  title,
  description,
  path,
  absoluteTitle = false,
  type = "WebPage",
}: PageSeo & { type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage" | "FAQPage" }) {
  const url = absoluteUrl(path);
  return (
    <JsonLdScript
      data={{
        "@context": "https://schema.org",
        "@type": type,
        "@id": `${url}#webpage`,
        url,
        name: pageTitle(title, absoluteTitle),
        description,
        inLanguage: "en-IN",
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": ORG_ID },
        primaryImageOfPage: { "@type": "ImageObject", url: ogImage.url },
      }}
    />
  );
}
