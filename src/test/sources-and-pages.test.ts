import { describe, expect, it } from "vitest";
import { pageHead } from "@/lib/engine/page-head";
import { TRUST_COPY } from "@/lib/engine/trust-copy";
import { seoPages } from "@/seo.config";
import { classifySource, landedOnFrontPage } from "../../scripts/source-status";

describe("weekly source check", () => {
  it("fails only for pages that no longer exist", () => {
    expect(classifySource({ status: 200 })).toBe("ok");
    expect(classifySource({ status: 404 })).toBe("gone");
    expect(classifySource({ status: 410 })).toBe("gone");
    expect(classifySource({ errorCode: "ENOTFOUND" })).toBe("gone");
  });
  it("does not call a page gone when the site only refuses robots or is down", () => {
    for (const status of [202, 401, 403, 405, 406, 429, 500, 503])
      expect(classifySource({ status })).toBe("check-by-hand");
    expect(classifySource({ errorCode: "ETIMEDOUT" })).toBe("check-by-hand");
  });
  it("notices a deep link that now opens the front page", () => {
    expect(landedOnFrontPage("https://example.org/el/a/b", "https://example.org/el/")).toBe(true);
    expect(landedOnFrontPage("https://example.org/el/a/b", "https://example.org/en/a/b")).toBe(
      false,
    );
    expect(landedOnFrontPage("https://example.org/", "https://example.org/")).toBe(false);
  });
});

describe("page titles and descriptions", () => {
  const pages = seoPages();
  it("are unique and of a readable length", () => {
    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length);
    expect(new Set(pages.map((p) => p.desc)).size).toBe(pages.length);
    for (const p of pages) {
      expect(p.title.length, p.title).toBeLessThanOrEqual(65);
      expect(p.desc!.length, p.desc).toBeGreaterThan(100);
      expect(p.desc!.length, p.desc).toBeLessThanOrEqual(165);
    }
  });
  it("match the page's own head", () => {
    const head = pageHead("el", "coverage");
    expect(head.meta[0]).toEqual({ title: pages.find((p) => p.path === "/el/coverage")!.title });
  });
  it("have the same texts in both languages", () =>
    expect(Object.keys(TRUST_COPY.el).sort()).toEqual(Object.keys(TRUST_COPY.en).sort()));
});
