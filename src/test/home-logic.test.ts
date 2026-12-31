import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { homePage } from "@/home/serve";
import { NATIONAL, NATIONAL_READ_DATE, nationalFor } from "@/lib/engine/national";
import { EU_COUNTRIES } from "@/lib/engine/rules";

// The homepage is one hand-made file, so the test runs the very block that ships in it.
const html = readFileSync(resolve("src/home/home.html"), "utf8");
const block = html.slice(html.indexOf("// <home-logic>"), html.indexOf("// </home-logic>"));
const { evaluateCase, checkDates, addMonths, parseDay } = new Function(
  `${block}\nreturn { evaluateCase, checkDates, addMonths, parseDay };`,
)();

const TODAY = "2026-12-31";
const base = {
  seller: "business",
  condition: "new",
  usedTerm: "unsure",
  purchaseDate: "2026-08-01",
  deliveryDate: "",
  faultDate: "2026-12-01",
  defect: "stopped_working",
  online: true,
};
const run = (over: Record<string, unknown> = {}, country: string | null = null, annex = true) =>
  evaluateCase({ ...base, ...over }, TODAY, annex, country ? nationalFor(country) : null);
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

describe("homepage checker: dates", () => {
  it("asks for the purchase date instead of assuming one", () =>
    expect(checkDates({ ...base, purchaseDate: "" }, TODAY).purchase).toBe("missing"));
  it("refuses future, impossible and very old dates", () => {
    expect(checkDates({ ...base, purchaseDate: "2027-01-01" }, TODAY).purchase).toBe("future");
    expect(checkDates({ ...base, purchaseDate: "0026-08-01" }, TODAY).purchase).toBe("invalid");
    expect(parseDay("2026-02-30")).toBe(null);
  });
  it("refuses a delivery before the purchase and a fault before the delivery", () => {
    expect(checkDates({ ...base, deliveryDate: "2026-07-01" }, TODAY).delivery).toBe(
      "beforePurchase",
    );
    expect(checkDates({ ...base, faultDate: "2026-07-31" }, TODAY).fault).toBe("beforeDelivery");
  });
  it("does not ask for a fault date when there is no fault", () =>
    expect(checkDates({ ...base, defect: "changed_mind", faultDate: "" }, TODAY)).toEqual({}));
  it("counts calendar anniversaries, 29 February included", () => {
    expect(iso(addMonths(parseDay("2024-02-29"), 24))).toBe("2026-02-28");
    expect(iso(addMonths(parseDay("2024-12-31"), 24))).toBe("2026-12-31");
  });
});

describe("homepage checker: guarantee", () => {
  it("claims within two years go to the seller", () => {
    const r = run();
    expect(r).toMatchObject({ status: "claim", letterKind: "guarantee", inProofEu: true });
    expect(iso(r.periodEnd)).toBe("2028-08-01");
  });
  it("includes the last day of the second year and excludes the next one", () => {
    expect(run({ purchaseDate: "2024-12-31", faultDate: "2026-12-31" }).status).toBe("claim");
    expect(run({ purchaseDate: "2024-12-30", faultDate: "2026-12-31" }).status).toBe("past_annex");
    expect(run({ purchaseDate: "2024-12-30", faultDate: "2026-12-31" }, null, false).status).toBe(
      "past",
    );
  });
  it("judges the presumption by the day the fault appeared, not by today", () => {
    const r = run({ purchaseDate: "2025-11-15", faultDate: "2026-10-20" }); // month 11, checked in month 13
    expect(r.inProofEu).toBe(true);
    expect(run({ purchaseDate: "2025-11-15", faultDate: "2026-11-16" }).inProofEu).toBe(false);
  });
  it("flags a fault that appeared in time but is reported after two years", () =>
    expect(run({ purchaseDate: "2024-10-01", faultDate: "2026-09-01" })).toMatchObject({
      status: "late",
      letterKind: "assessment",
    }));
  it("offers a refund only after a failed or refused repair", () => {
    expect(run({ defect: "repair_failed" })).toMatchObject({ status: "refund", wantsRefund: true });
    expect(run().wantsRefund).toBe(false);
  });
});

describe("homepage checker: repair extension", () => {
  it("follows the contract date, not the delivery date", () => {
    expect(run({ purchaseDate: "2026-07-20", deliveryDate: "2026-08-05" }).extension).toBe(false);
    expect(run({ purchaseDate: "2026-07-31", deliveryDate: "2026-08-05" }).extension).toBe(true);
    expect(run({ purchaseDate: "2026-07-30" }).extension).toBe(false);
  });
  it("uses the later Austrian start date", () => {
    expect(run({ purchaseDate: "2026-09-30" }, "AT").extension).toBe(false);
    expect(run({ purchaseDate: "2026-10-01" }, "AT").extension).toBe(true);
    expect(run({ purchaseDate: "2026-07-31" }, "GR").extension).toBe(true);
  });
});

describe("homepage checker: second-hand and private sales", () => {
  const used = { condition: "secondhand", purchaseDate: "2025-06-01", faultDate: "2026-12-01" }; // month 18
  it("does not cut second-hand goods to one year without an agreement", () => {
    expect(run({ ...used, usedTerm: "none" }).status).toBe("claim");
    expect(run({ ...used, usedTerm: "unsure" }).status).toBe("used_check");
    expect(run({ ...used, usedTerm: "short" }).status).toBe("used_check");
  });
  it("gives no withdrawal right against a private seller", () =>
    expect(
      run({ seller: "private", defect: "changed_mind", purchaseDate: "2026-12-28" }),
    ).toMatchObject({
      status: "private",
      letterKind: "enquiry",
      guaranteeApplies: false,
    }));
});

describe("homepage checker: withdrawal", () => {
  const mind = { defect: "changed_mind", faultDate: "" };
  it("runs 14 days from delivery", () => {
    expect(run({ ...mind, purchaseDate: "2026-12-10", deliveryDate: "2026-12-17" }).status).toBe(
      "withdraw_ok",
    );
    expect(run({ ...mind, purchaseDate: "2026-12-10", deliveryDate: "2026-12-16" }).status).toBe(
      "withdraw_late",
    );
  });
  it("does not apply to a purchase in a shop", () =>
    expect(run({ ...mind, purchaseDate: "2026-12-28", online: false }).status).toBe(
      "withdraw_shop",
    ));
});

describe("homepage checker: official national pages", () => {
  it("mentions a longer national period only where a page states it", () => {
    const old = { purchaseDate: "2024-06-01", faultDate: "2026-11-01" }; // month 29
    expect(run(old, "ES")).toMatchObject({ status: "national", natYears: 3 });
    expect(run(old, "GR").status).toBe("past_annex");
    expect(run(old, "NL").status).toBe("national_open");
    expect(run(old, "CY").status).toBe("past_annex");
  });
  it("does not apply a period before its start date", () =>
    expect(run({ purchaseDate: "2021-12-31", faultDate: "2024-06-01" }, "ES").status).toBe(
      "past_annex",
    ));
  it("has one record per EU country, each fact with a link", () => {
    expect(NATIONAL.map((n) => n.code).sort()).toEqual(EU_COUNTRIES.map((c) => c[0]).sort());
    expect(NATIONAL_READ_DATE).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    for (const n of NATIONAL)
      if (n.years || n.proof || n.open || n.note || n.repair) expect(n.url).toMatch(/^https:\/\//);
    expect(NATIONAL.filter((n) => n.notice)).toHaveLength(18);
  });
});

describe("homepage: page", () => {
  it("ships the country data inside the page", () => {
    const m = homePage().match(
      /<script type="application\/json" id="national-data">([^<]+)<\/script>/,
    );
    expect(JSON.parse(m![1]!).countries).toHaveLength(27);
  });
  it("loads no script from another host", () =>
    expect(homePage().match(/<script[^>]+src="https?:/g)).toBeNull());
  it("keeps the design source in step with the served page", () => {
    const design = readFileSync(resolve("design/home.html"), "utf8");
    expect(design.includes(block)).toBe(true);
  });
});
