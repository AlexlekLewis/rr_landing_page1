// ============================================================
// itCopy.test.ts — guards on the /tours copy, in both reading levels.
//
// 1. The two upcoming tours and the estimated price are what Alex set on
//    29 Sep 2026, and the tour ids (stored in applications.tour_interest)
//    don't drift.
// 2. The September 2026 camp's prices never come back as the new tours' price.
// 3. None of the banned sales phrases from the copy rules, and "player", not "child".
// ============================================================
import { describe, it, expect } from "vitest";
import {
  COPY,
  TOURS,
  TOUR_LENGTH_DAYS,
  PRICE_ESTIMATE_AUD,
  INCLUSIONS_CONFIRMED,
  fmtRangeAUD,
  getPlayerTypes,
} from "./itCopy";
import { priceTier } from "../../lib/hpcCamp2027";

/** Every string in a copy variant (functions are called with a sample range). */
const allStrings = (node: unknown, out: string[] = []): string[] => {
  if (typeof node === "string") out.push(node);
  else if (typeof node === "function") out.push(String((node as (r: unknown) => unknown)({ min: 1, max: 2 })));
  else if (Array.isArray(node)) node.forEach((n) => allStrings(n, out));
  else if (node && typeof node === "object") Object.values(node).forEach((n) => allStrings(n, out));
  return out;
};

describe("the tours and the estimate", () => {
  it("names the one upcoming tour by window, with a stable id", () => {
    expect(TOURS).toEqual([{ id: "2027-04-april", window: "27 March \u2013 10 April 2027" }]);
    expect(TOUR_LENGTH_DAYS).toBe(15);
  });

  it("shows the estimate as both ends of the range", () => {
    expect(PRICE_ESTIMATE_AUD).toEqual({ min: 6000, max: 7000 });
    expect(fmtRangeAUD(PRICE_ESTIMATE_AUD)).toBe("$6,000–$7,000");
  });

  it("keeps the September inclusions hidden until the new tours' inclusions are confirmed", () => {
    expect(INCLUSIONS_CONFIRMED).toBe(false);
  });
});

describe.each(["simple", "standard"] as const)("%s copy", (level) => {
  const copy = COPY[level];

  it("never claims players are filmed, assessed or given a written plan (Andy, 1 Dec 2026)", () => {
    for (const str of allStrings(copy)) {
      expect(str).not.toMatch(/\bfilm(ed)?\b|video (analysis|review)|\bassess|evaluation|development plan|written plan|plan for what to work on/i);
    }
  });

  it("says players must be 12+ and parents do not travel (Andy, 1 Dec 2026)", () => {
    expect(copy.hero.eligibility).toMatch(/12 and over/);
    expect(copy.hero.eligibility).toMatch(/Parents do not travel/);
    expect(copy.form.toursLead).toMatch(/12 or older/);
  });

  it("tells players what to bring, kit is extra, and insurance covering cricket is compulsory", () => {
    const all = allStrings(copy.packing).join(" ");
    expect(all).toMatch(/whites/i);
    expect(all).toMatch(/spikes/i);
    expect(all).toMatch(/Not included in the tour price/);
    expect(copy.packing.insuranceTitle).toMatch(/compulsory/i);
    expect(copy.packing.insuranceBody).toMatch(/covers playing cricket/);
  });

  it("never says the coaches pick the team (Andy, 10 Nov 2026)", () => {
    for (const str of allStrings(copy)) expect(str).not.toMatch(/coaches (pick|are picking)/i);
  });

  it("opens the hero with the player's opportunity, not the centre's record", () => {
    expect(copy.hero.lead).toMatch(/^This is an incredible opportunity to build your skillset in the Rajasthan Royals environment during the IPL season\./);
  });

  it("never mentions Sanju Samson, who no longer plays for the Royals", () => {
    for (const str of allStrings(copy)) expect(str).not.toMatch(/samson/i);
  });

  it("never mentions the dropped late December / early January tour, or a choice of tours", () => {
    // "31 December 2026" is the Early Bird deadline (Andy, 2 Dec 2026), not a tour.
    for (const str of allStrings(copy)) {
      expect(str.replace(/31 December 2026|from 1 January/gi, "")).not.toMatch(/december|january|one tour or both|two tours/i);
    }
  });
  // What the page renders while INCLUSIONS_CONFIRMED is false: everything except
  // the September inclusions lists, which are kept only as the record.
  const { included, includedHeading, includedNote, notIncluded, notIncludedHeading, notIncludedNote, ...pricing } =
    copy.pricing;
  const rendered = allStrings({ ...copy, pricing }).join("\n");

  it("says the price is an estimate, per player, and that the exact price comes before anyone commits", () => {
    expect(copy.pricing.heading).toBe("Budget Approximately $6,000–$7,000");
    expect(copy.hero.priceLabel).toMatch(/estimated/i);
    expect(copy.hero.priceUnit).toBe("per player");
    expect(copy.hero.priceNote).toMatch(/estimate/i);
    expect(copy.pricing.intro).toMatch(/exact price/i);
  });

  it("never shows the September 2026 camp's prices or flight estimate", () => {
    expect(rendered).not.toMatch(/2,100|2,700|2,200|1,500|incl(uding)? GST/i);
  });

  it("uses the real tour dates and invents no others (Andy, 1 Dec 2026)", () => {
    expect(copy.hero.dateline).not.toMatch(/to be announced/i);
    expect(copy.hero.tourLength).toBe("Two weeks \u00b7 13 nights");
    expect(copy.hero.comingSoonLabel).toBe("27 March \u2013 10 April 2027");
    // The only day-of-month dates in the copy are arrival (27 March), departure (10 April)
    // and, only while the Early Bird runs, its deadline (31 December 2026) and the price rise (1 January).
    const dates = rendered.match(/\b\d{1,2} (January|February|March|April|May|June|July|August|September|October|November|December)\b/g) || [];
    expect(new Set(dates)).toEqual(new Set(["27 March", "10 April", ...(priceTier() === "early" ? ["31 December", "1 January"] : [])]));
    expect(rendered).not.toMatch(/dates (are )?not set|when the tour has dates|about 10 days|about ten days/i);
  });

  it("uses none of the banned sales phrases", () => {
    expect(rendered).not.toMatch(
      /\bup to\b|from just|as little as|limited time|limited places|only a few spots|sign up early|registering early|\binvestment\b|act now|don't miss|cutting.edge|world.class|\bunlock\b|\bjourney\b/i,
    );
  });

  it('says "player", not "child"', () => {
    expect(rendered).not.toMatch(/\bchild(ren)?\b/i);
  });

  it("asks whether the player trains with us, with no price attached", () => {
    const types = getPlayerTypes(copy);
    expect(types.map((t) => t.key)).toEqual(["royals_program", "external"]);
    for (const t of types) {
      expect(t.heading).toBeTruthy();
      expect(t.who).toBeTruthy();
      expect(`${t.heading} ${t.who}`).not.toMatch(/\$/);
    }
  });
});
