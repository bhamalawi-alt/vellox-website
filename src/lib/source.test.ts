import { describe, expect, it } from "bun:test";
import { enquirySource, recordFirstPage, referrerHost, utmFromUrl } from "./source";

function memory() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
}

describe("enquiry source", () => {
  it("keeps only the first page of the visit", () => {
    const s = memory();
    recordFirstPage(s, "/website-design-libya", "?utm_source=google&utm_medium=cpc");
    recordFirstPage(s, "/contact", "");
    const out = enquirySource({ pathname: "/contact", referrer: "https://www.google.com/search?q=x", store: s });
    expect(out).toEqual({
      _page: "/contact",
      _first_page: "/website-design-libya",
      _referrer: "www.google.com",
      _utm: "utm_source=google&utm_medium=cpc",
    });
  });
  it("sends empty strings when nothing is known", () => {
    const out = enquirySource({ pathname: "/ar/contact", referrer: "", store: memory() });
    expect(out).toEqual({ _page: "/ar/contact", _first_page: "", _referrer: "", _utm: "" });
  });
  it("drops the referrer path and query, and bad referrers", () => {
    expect(referrerHost("https://t.co/abc?token=1")).toBe("t.co");
    expect(referrerHost("not a url")).toBe("");
  });
  it("picks only the four utm tags, in order", () => {
    expect(utmFromUrl("/?utm_content=b&foo=1&utm_source=a&utm_term=z&utm_campaign=c")).toBe(
      "utm_source=a&utm_campaign=c&utm_content=b",
    );
  });
  it("survives blocked storage", () => {
    const blocked = {
      getItem: () => {
        throw new Error("no");
      },
      setItem: () => {
        throw new Error("no");
      },
    };
    recordFirstPage(blocked, "/", "");
    expect(enquirySource({ pathname: "/contact", referrer: "", store: blocked })._first_page).toBe("");
  });
});
