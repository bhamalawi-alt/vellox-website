import { describe, expect, it } from "bun:test";
import { gtagInitScript, isAnalyticsHost, isMeasurementId, leadEventFor, parseConsent, trackEvent } from "./analytics";
import { privacySections } from "./privacy";
import { BOOKING_URL } from "../content/site";
import { COPY as PRIVACY_EN } from "../content/pages/privacy";
import { COPY as PRIVACY_AR } from "../content/ar/pages/privacy";

describe("measurement id", () => {
  it("accepts a GA4 id", () => {
    expect(isMeasurementId("G-AB12CD34EF")).toBe(true);
  });
  it("rejects empty, Universal Analytics and malformed ids", () => {
    expect(isMeasurementId("")).toBe(false);
    expect(isMeasurementId("UA-12345-1")).toBe(false);
    expect(isMeasurementId("G-ab12'); alert(1);//")).toBe(false);
  });
});

describe("booking link", () => {
  it("counts a click on the booking page link as book_call_click", () => {
    expect(leadEventFor(BOOKING_URL)).toEqual({ name: "book_call_click", params: { method: "booking_page" } });
    expect(BOOKING_URL).toBe("https://cal.com/velloxstudio/intro-call");
  });
  it("still counts WhatsApp and email clicks, and nothing else", () => {
    expect(leadEventFor("https://wa.me/201055212405")!.name).toBe("whatsapp_click");
    expect(leadEventFor("mailto:info@velloxstudio.com")!.name).toBe("email_click");
    expect(leadEventFor("/contact")).toBe(null);
    expect(leadEventFor("https://example.com/cal.com/")).toBe(null);
  });
});

describe("analytics host", () => {
  it("allows the live site only", () => {
    expect(isAnalyticsHost("www.velloxstudio.com")).toBe(true);
    expect(isAnalyticsHost("velloxstudio.com")).toBe(true);
    expect(isAnalyticsHost("WWW.VelloxStudio.com")).toBe(true);
  });
  it("refuses localhost, preview deployments and look-alike hosts", () => {
    for (const host of ["localhost", "127.0.0.1", "round-math-59b4.example.workers.dev", "vellox-website.pages.dev", "velloxstudio.com.evil.example", "staging.velloxstudio.com", ""]) {
      expect(isAnalyticsHost(host), host).toBe(false);
    }
  });
});

describe("stored consent", () => {
  it("reads only the two known values", () => {
    expect(parseConsent("granted")).toBe("granted");
    expect(parseConsent("denied")).toBe("denied");
    expect(parseConsent(null)).toBe(null);
    expect(parseConsent("yes")).toBe(null);
  });
});

describe("gtag init", () => {
  it("configures the id and denies every ads signal", () => {
    const script = gtagInitScript("G-AB12CD34EF");
    expect(script).toContain(`gtag('config', 'G-AB12CD34EF')`);
    expect(script).toContain(`analytics_storage: 'granted'`);
    expect(script).toContain(`ad_storage: 'denied'`);
    expect(script).toContain(`ad_user_data: 'denied'`);
    expect(script).toContain(`ad_personalization: 'denied'`);
  });
});

describe("privacy policy analytics wording", () => {
  for (const [name, copy] of [["en", PRIVACY_EN], ["ar", PRIVACY_AR]] as const) {
    it(`${name}: says there is no analytics while analytics is off`, () => {
      const collect = privacySections(copy, false)[1].paragraphs;
      expect(collect).toContain(copy.analytics.off);
      expect(collect.some((p) => p.includes("Google"))).toBe(false);
    });
    it(`${name}: names Google Analytics and consent once it is on`, () => {
      const sections = privacySections(copy, true);
      const all = sections.flatMap((s) => s.paragraphs);
      expect(all).not.toContain(copy.analytics.off);
      for (const p of copy.analytics.on) expect(sections[1].paragraphs).toContain(p);
      expect(sections[3].paragraphs).toContain(copy.analytics.processor);
    });
  }
});

describe("lead events", () => {
  it("counts WhatsApp and email links as leads", () => {
    expect(leadEventFor("https://wa.me/201055212405?text=Hi")).toEqual({ name: "whatsapp_click", params: { method: "whatsapp" } });
    expect(leadEventFor("mailto:info@velloxstudio.com")).toEqual({ name: "email_click", params: { method: "email" } });
  });
  it("ignores every other link", () => {
    expect(leadEventFor("https://www.velloxstudio.com/contact")).toBe(null);
    expect(leadEventFor("https://www.instagram.com/vellox.studio")).toBe(null);
    expect(leadEventFor("")).toBe(null);
  });
  it("sends nothing before the visitor accepts analytics", () => {
    const g = globalThis as { gtag?: unknown };
    delete g.gtag;
    expect(() => trackEvent("generate_lead", { method: "contact_form" })).not.toThrow();
  });
  it("sends the event through gtag once it is loaded", () => {
    const calls: unknown[][] = [];
    const g = globalThis as { gtag?: (...args: unknown[]) => void };
    g.gtag = (...args) => calls.push(args);
    trackEvent("generate_lead", { method: "contact_form", language: "ar" });
    delete g.gtag;
    expect(calls).toEqual([["event", "generate_lead", { method: "contact_form", language: "ar" }]]);
  });
});
