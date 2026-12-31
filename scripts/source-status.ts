/**
 * What one source check means. Only a page that is really gone fails the weekly job: several official
 * Greek sites (gov.gr, hellenicparliament.gr, aade.gr) answer 403 to data-centre robots while they
 * open normally in a browser, so "refused" and "unreachable" ask for a look by hand instead.
 */
export type SourceState = "ok" | "gone" | "check-by-hand";

export function classifySource(result: { status?: number; errorCode?: string }): SourceState {
  const { status, errorCode } = result;
  if (status === 404 || status === 410) return "gone";
  if (status === undefined) return errorCode === "ENOTFOUND" ? "gone" : "check-by-hand";
  return status >= 200 && status < 300 && status !== 202 ? "ok" : "check-by-hand";
}

/** A deep link that now lands on the site's front page usually means the page was removed. */
export function landedOnFrontPage(requested: string, final: string): boolean {
  const depth = (url: string) => new URL(url).pathname.split("/").filter(Boolean).length;
  return depth(requested) >= 2 && depth(final) <= 1;
}
