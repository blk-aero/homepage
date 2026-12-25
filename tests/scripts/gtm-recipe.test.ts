import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

describe("GTM Container Recipe", () => {
  it("contains valid, parsable JSON matching the GTM format", () => {
    const recipePath = path.join(process.cwd(), "docs", "gtm-container-recipe.json");
    expect(fs.existsSync(recipePath)).toBe(true);

    const content = fs.readFileSync(recipePath, "utf-8");
    const json = JSON.parse(content);

    expect(json).toHaveProperty("exportFormatVersion");
    expect(json).toHaveProperty("containerVersion");
    expect(json.containerVersion).toHaveProperty("container");
    expect(json.containerVersion.container.publicId).toBe("GTM-WL3NKNLP");
    expect(json.containerVersion).toHaveProperty("variable");
    expect(json.containerVersion).toHaveProperty("trigger");
    expect(json.containerVersion).toHaveProperty("tag");
  });

  it("keeps unstructured final CTA fields out of ad-platform mappings", () => {
    const recipePath = path.join(process.cwd(), "docs", "gtm-container-recipe.json");
    const content = fs.readFileSync(recipePath, "utf-8");
    const json = JSON.parse(content);
    const variables = json.containerVersion.variable.map((variable: { name: string }) => variable.name);
    const serializedTags = JSON.stringify(json.containerVersion.tag);

    expect(variables).not.toContain("DLV - location");
    expect(variables).not.toContain("DLV - objective");
    expect(serializedTags).not.toContain("{{DLV - location}}");
    expect(serializedTags).not.toContain("{{DLV - objective}}");
  });

  it("uses the same published measurement ID for all GA4 events", () => {
    const recipePath = path.join(process.cwd(), "docs", "gtm-container-recipe.json");
    const content = fs.readFileSync(recipePath, "utf-8");
    const json = JSON.parse(content);
    const variables = json.containerVersion.variable;
    const tags = json.containerVersion.tag;

    expect(variables).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: "Constant - GA4 Measurement ID",
          parameter: [{ type: "TEMPLATE", key: "value", value: "G-38GBP0L75Z" }]
        })
      ])
    );

    for (const eventName of ["whatsapp_click", "email_click", "social_click"]) {
      const tag = tags.find((candidate: { name: string }) => candidate.name === `GA4 Event - ${eventName}`);
      expect(tag.parameter).toEqual(
        expect.arrayContaining([
          {
            type: "TEMPLATE",
            key: "measurementIdOverride",
            value: "{{Constant - GA4 Measurement ID}}"
          }
        ])
      );
    }
  });

  it("initializes Google once and sends the one native action only on whatsapp_click", () => {
    const recipe = JSON.parse(fs.readFileSync("docs/gtm-container-recipe.json", "utf8"));
    const { tag, trigger } = recipe.containerVersion;
    const types = (type: string) => tag.filter((t: {type: string}) => t.type === type);
    const contact = trigger.find((t: {name: string}) => t.name === "Custom Event - whatsapp_click");
    expect(types("googtag")).toHaveLength(1);
    expect(types("googtag")[0]).toMatchObject({
      parameter: [{ type: "TEMPLATE", key: "tagId", value: "G-38GBP0L75Z" }],
      firingTriggerId: ["2147479573"], tagFiringOption: "ONCE_PER_EVENT"
    });
    expect(types("awct")).toHaveLength(1);
    const ads = types("awct")[0];
    expect(ads).toMatchObject({ firingTriggerId: [contact.triggerId], tagFiringOption: "ONCE_PER_EVENT" });
    expect(ads.parameter).toEqual(expect.arrayContaining([
      { type: "TEMPLATE", key: "conversionId", value: "16512109726" },
      { type: "TEMPLATE", key: "conversionLabel", value: "G9eTCJylw9QdEJ6Zy8E9" },
      { type: "BOOLEAN", key: "enableConversionLinker", value: "true" }
    ]));
    const events = types("gaawe").filter((t: {name: string}) => t.name === "GA4 Event - whatsapp_click");
    expect(events).toHaveLength(1);
    expect(events[0].firingTriggerId).toEqual([contact.triggerId]);
    expect(JSON.stringify([ads, events])).not.toMatch(/link_url|outbound_url|conversionValue|DLV - (?:location|objective|message|email|phone)/);
    expect(JSON.stringify(recipe)).not.toMatch(/accountId|containerId|fingerprint|gtm_auth|gtm_preview/);
  });

  it("uses valid GTM condition filters for custom event triggers", () => {
    const recipePath = path.join(process.cwd(), "docs", "gtm-container-recipe.json");
    const content = fs.readFileSync(recipePath, "utf-8");
    const json = JSON.parse(content);
    const triggers = json.containerVersion.trigger;

    for (const eventName of ["whatsapp_click", "email_click", "social_click"]) {
      const trigger = triggers.find((candidate: { name: string }) => candidate.name === `Custom Event - ${eventName}`);
      expect(trigger).toMatchObject({
        type: "CUSTOM_EVENT",
        customEventFilter: [
          {
            type: "EQUALS",
            parameter: [
              { type: "TEMPLATE", key: "arg0", value: "{{_event}}" },
              { type: "TEMPLATE", key: "arg1", value: eventName }
            ]
          }
        ]
      });
      expect(JSON.stringify(trigger.customEventFilter)).not.toContain('"type":"TEMPLATE","key":"eventName"');
    }
  });
});
