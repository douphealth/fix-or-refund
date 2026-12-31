// Site-wide SEO settings used by src/lib/seo-edge.ts, /sitemap.xml and /llms.txt.
export type SeoPage = { path: string; title: string; section?: string; desc?: string; lastmod?: string };
import { TRUST_PAGES } from "@/components/desk/TrustPage";
import { get } from "@/lib/engine/i18n";

export const SEO = {
  origin: "https://fixorrefund.shop",
  pagesDevHost: "fix-or-refund.pages.dev",
  name: "Fix or Refund?",
  description: "Broken product? A private consumer desk that checks your likely next step (repair, replacement or refund) with source-linked guidance on seller remedies. Not legal advice.",
  lang: "en",
  logo: "/favicon.svg" as string | undefined,
  sameAs: [] as string[],
  sectionNames: { en: "Consumer Desk", el: "Γραφείο Καταναλωτή" } as Record<string, string>,
  keepTrailingSlash: false,
  // Google AdSense publisher ID ("ca-pub-…"). Empty = no ad code and no /ads.txt.
  adsenseClient: "",
};

export const LLMS_NOTES: string[] = [
  "Guidance is general consumer information, not legal advice; it explains possible remedies and links to official sources.",
  "The checkers apply the EU minimum: 2-year legal guarantee from delivery and 12-month reversed burden of proof (Directive (EU) 2019/771). The one-time 12-month extension after a repair (Directive (EU) 2024/1799) is for sales contracts concluded from 31 July 2026, once in national law.",
  "National periods on the coverage page are reading notes from official pages, each with its link and reading date. No qualified lawyer has certified them.",
];

/** Same title and description as the page's own <head>, so sitemap, llms.txt and page never disagree. */
const page = (lang: "en" | "el", id: string, section: string): SeoPage => ({
  path: id === "checker" ? `/${lang}` : `/${lang}/${id}`,
  title: get(lang, `${id}MetaTitle`) as string,
  desc: get(lang, `${id}MetaDesc`) as string,
  section,
});

export function seoPages(): SeoPage[] {
  return [
    // The designed homepage: it canonicalises to itself, so it belongs in the sitemap too.
    { path: "/", title: "Fix or Refund? — EU consumer rights checker", section: "Consumer desk", desc: "Three-step check of the seller's legal guarantee, the repair extension and the 14-day withdrawal, with a draft letter to the seller. English and Greek." },
    page("en", "checker", "Consumer desk"),
    page("el", "checker", "Consumer desk"),
    ...TRUST_PAGES.map((p) => page("en", p, "English pages")),
    ...TRUST_PAGES.map((p) => page("el", p, "Greek pages")),
  ];
}
