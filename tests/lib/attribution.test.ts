import { describe, it, expect } from "vitest";
import { mergeFirstTouchAttribution, parseAttributionParams, parseStoredAttribution } from "../../src/lib/attribution";

describe("attribution parser", () => {
  it("extracts utm and gclid", () => {
    const result = parseAttributionParams("?utm_source=google&utm_campaign=test&gclid=abc123");

    expect(result).toMatchObject({
      utm_source: "google",
      utm_campaign: "test",
      gclid: "abc123"
    });
  });

  it("keeps only nonempty string values for supported stored keys", () => {
    expect(parseStoredAttribution(JSON.stringify({
      utm_source: "google",
      utm_medium: "",
      utm_campaign: 42,
      utm_term: ["unexpected"],
      utm_content: { nested: true },
      gclid: "first-click",
      event: "unexpected"
    }))).toEqual({ utm_source: "google", gclid: "first-click" });
  });

  it.each([null, "null", "[]", '"google"', "42", "{"])("ignores invalid stored attribution %s", (raw) => {
    expect(parseStoredAttribution(raw)).toEqual({});
  });

  it("preserves first-touch attribution when later visits only include partial campaign values", () => {
    const stored = {
      utm_source: "google",
      utm_medium: "cpc",
      utm_campaign: "obra",
      gclid: "first-click"
    };
    const laterVisit = parseAttributionParams("?utm_source=linkedin&utm_content=retargeting");

    expect(mergeFirstTouchAttribution(stored, laterVisit)).toEqual({
      utm_source: "google",
      utm_medium: "cpc",
      utm_campaign: "obra",
      utm_content: "retargeting",
      gclid: "first-click"
    });
  });
});
