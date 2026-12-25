import { test, expect } from "@playwright/test";

function whatsappTextFromHref(href: string | null): string {
  return new URL(href || "").searchParams.get("text") || "";
}

function visibleWhatsAppText(text: string): string {
  return text.replace(/[\u200E\u00A0\u200B\u200C\u200D\u2800]/g, "");
}

test("utm survives internal navigation in whatsapp click analytics", async ({ page }) => {
  await page.goto("/blog?utm_source=google&utm_medium=cpc&utm_campaign=teste&gclid=abc123");
  const blogUrl = page.url();

  await page.goto("/", { referer: blogUrl });

  const cta = page.locator('[data-testid="whatsapp-cta"]').first();
  const href = await cta.getAttribute("href");
  expect(whatsappTextFromHref(href)).not.toContain("gclid");

  await cta.dispatchEvent("click");

  const payload = await page.evaluate(() => {
    const events = Array.isArray(window.dataLayer) ? window.dataLayer : [];
    return events.find((event) => event.event === "whatsapp_click");
  });

  expect(payload).toMatchObject({
    gclid: "abc123",
    utm_source: "google"
  });
  expect(payload.event_timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  expect(payload.landing_page).toBe("/blog");
  expect(payload.previous_page).toBe("/blog");
});

test("first-touch attribution wins over later conflicting campaign params", async ({ page }) => {
  await page.goto("/?utm_source=google&utm_medium=cpc&utm_campaign=home&gclid=first-click");
  const firstTouchUrl = page.url();
  await page.goto(
    "/?utm_source=linkedin&utm_medium=social&utm_campaign=retargeting&utm_content=later&gclid=second-click",
    { referer: firstTouchUrl }
  );

  const cta = page.locator('[data-testid="whatsapp-cta"]').first();
  const text = whatsappTextFromHref(await cta.getAttribute("href"));
  expect(text).not.toContain("utm_source");
  expect(text).not.toContain("gclid");

  await cta.dispatchEvent("click");

  const payload = await page.evaluate(() => {
    const events = Array.isArray(window.dataLayer) ? window.dataLayer : [];
    return events.find((event) => event.event === "whatsapp_click");
  });

  expect(payload).toMatchObject({
    cta_location: "home-hero",
    whatsapp_greeting_id: "google-cpc-home.home-hero.v1",
    utm_source: "google",
    utm_medium: "cpc",
    utm_campaign: "home",
    utm_content: "later",
    gclid: "first-click"
  });
  expect(payload.event_timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  expect(payload.landing_page).toBe("/");
  expect(payload.previous_page).toBe("/");
});

test("homepage whatsapp CTA keeps message simple while click payload keeps attribution", async ({
  page
}) => {
  await page.goto("/?utm_source=google&utm_medium=cpc&utm_campaign=home&gclid=abc123");

  const cta = page.locator('[data-testid="whatsapp-cta"]').first();
  await expect(cta).toBeVisible();

  const text = whatsappTextFromHref(await cta.getAttribute("href"));
  expect(visibleWhatsAppText(text)).toContain("Oi, quero falar com a BLK.");
  expect(text).not.toContain("CTA:");
  expect(text).not.toContain("utm_source");
  expect(text).not.toContain("gclid");
  expect(text).not.toContain("orçamento");

  await cta.dispatchEvent("click");

  const payload = await page.evaluate(() => {
    const events = Array.isArray(window.dataLayer) ? window.dataLayer : [];
    return events.find((event) => event.event === "whatsapp_click");
  });

  expect(payload).toMatchObject({
    event: "whatsapp_click",
    page_path: "/",
    cta_location: "home-hero",
    utm_source: "google",
    gclid: "abc123"
  });
  expect(payload.event_timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  expect(payload.landing_page).toBe("/");
  expect(payload.previous_page).toBe("");
});

test("homepage triage section whatsapp CTA includes section location and attribution", async ({
  page
}) => {
  await page.goto("/?utm_source=google&gclid=abc123");

  const triageSection = page.getByTestId("section-triage-cards");
  const cta = triageSection.getByRole("link", { name: "Falar com especialista" });
  await expect(cta).toBeVisible();
  await expect(triageSection.locator("article").getByRole("link", { name: "Falar com especialista" })).toHaveCount(0);

  const text = whatsappTextFromHref(await cta.getAttribute("href"));
  expect(visibleWhatsAppText(text)).toContain("Oi, gostaria de falar com a BLK.");
  expect(text).not.toContain("Cluster selecionado:");
  expect(text).not.toContain("CTA:");
  expect(text).not.toContain("gclid");

  await cta.dispatchEvent("click");

  const payload = await page.evaluate(() => {
    const events = Array.isArray(window.dataLayer) ? window.dataLayer : [];
    return events.find(
      (event) => event.event === "whatsapp_click" && event.cta_location === "triage-section"
    );
  });

  expect(payload).toMatchObject({
    event: "whatsapp_click",
    page_path: "/",
    cta_location: "triage-section",
    gclid: "abc123"
  });
  expect(payload.event_timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  expect(payload.landing_page).toBe("/");
  expect(payload.previous_page).toBe("");
  expect(payload.selected_cluster).toBeUndefined();
});

test("homepage final CTA composer uses shared whatsapp payload behavior", async ({ page }) => {
  await page.goto("/?utm_source=google&gclid=abc123");

  const finalSection = page.getByTestId("section-final-cta");
  const finalHeading = finalSection.getByRole("heading", {
    name: "Converse com a BLK sobre o seu imóvel"
  });
  const location = finalSection.getByLabel("Município do imóvel");
  const objective = finalSection.getByLabel("Situação do imóvel");
  const finalCta = finalSection.getByRole("link", { name: "Falar com especialista" });

  await expect(finalHeading).toBeVisible();
  await expect(finalSection).toContainText(
    "A conversa inicial é gratuita e serve para preparar uma proposta para o seu caso."
  );
  await expect(location).toHaveAttribute("maxlength", "300");
  await expect(objective.getByRole("option", { name: "Preciso de orientação" })).toHaveAttribute("value", "Ainda não sei, preciso de orientação");
  await expect(finalCta).toBeVisible();

  await expect(objective).toHaveValue("");
  const initialText = whatsappTextFromHref(await finalCta.getAttribute("href"));
  expect(visibleWhatsAppText(initialText)).toContain("Olá! Quero conversar sobre a regularização do meu imóvel rural.");
  expect(initialText).not.toContain("CTA:");
  expect(initialText).not.toContain("Situação:");
  expect(initialText).not.toContain("gclid");

  const sectionBox = await finalSection.boundingBox();
  const headingBox = await finalHeading.boundingBox();
  const ctaBox = await finalCta.boundingBox();
  const locationBox = await location.boundingBox();
  const objectiveBox = await objective.boundingBox();
  expect(sectionBox).not.toBeNull();
  expect(headingBox).not.toBeNull();
  expect(ctaBox).not.toBeNull();
  expect(locationBox).not.toBeNull();
  expect(objectiveBox).not.toBeNull();
  if (locationBox && objectiveBox && ctaBox) {
    expect(Math.abs(locationBox.y - objectiveBox.y)).toBeLessThan(12);
    expect(ctaBox.y).toBeGreaterThanOrEqual(objectiveBox.y + objectiveBox.height);
  }

  const formBackground = await finalSection.locator("form").evaluate((node) => getComputedStyle(node).backgroundColor);
  const sectionBackground = await finalSection.evaluate((node) => getComputedStyle(node).backgroundColor);
  expect(sectionBackground).not.toBe("rgb(255, 255, 255)");
  expect(formBackground).toBe("rgba(0, 0, 0, 0)");

  await objective.selectOption({ label: "Venda ou acordo com loteador" });
  expect(whatsappTextFromHref(await finalCta.getAttribute("href"))).toContain("Situação: Venda ou negociação com loteador.");
  await location.fill("São José dos Campos - https://maps.app.goo.gl/exemplo");
  await objective.selectOption("Herança ou fração ideal");

  const text = whatsappTextFromHref(await finalCta.getAttribute("href"));
  expect(text).not.toContain("CTA:");
  expect(text).not.toContain("gclid");
  expect(text).toContain("Município: São José dos Campos - https://maps.app.goo.gl/exemplo.");
  expect(text).toContain("Situação: Herança ou fração ideal.");

  await finalCta.dispatchEvent("click");

  const payload = await page.evaluate(() => {
    const events = Array.isArray(window.dataLayer) ? window.dataLayer : [];
    return events.find(
      (event) => event.event === "whatsapp_click" && event.cta_location === "final-cta"
    );
  });

  expect(payload).toMatchObject({
    event: "whatsapp_click",
    page_path: "/",
    cta_location: "final-cta",
    gclid: "abc123"
  });
  expect(payload.location).toBeUndefined();
  expect(payload.objective).toBeUndefined();
  expect(payload.event_timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  expect(payload.landing_page).toBe("/");
  expect(payload.previous_page).toBe("");
});

test("final WhatsApp action opens the current message once per pointer, keyboard or form activation", async ({ page, context }) => {
  await context.route("https://wa.me/**", (route) => route.fulfill({ body: "WhatsApp" }));
  await page.goto("/?gclid=abc123");
  await page.getByRole("button", { name: "OK", exact: true }).click();

  const section = page.getByTestId("section-final-cta");
  const location = section.getByLabel("Município do imóvel");
  const objective = section.getByLabel("Situação do imóvel");
  const cta = section.getByRole("link", { name: "Falar com especialista" });
  const events = () => page.evaluate(() => (Array.isArray(window.dataLayer) ? window.dataLayer : [])
    .filter((event) => event.event === "whatsapp_click"));

  expect(await events()).toHaveLength(0);

  const activations = [
    { activate: () => cta.click(), place: "" },
    { activate: () => location.press("Enter"), place: "" },
    { activate: () => cta.press("Enter"), place: "Sítio em Bragança Paulista" },
    { activate: () => location.press("Enter"), place: "Chácara em Bragança Paulista" }
  ];
  for (const [index, { activate, place }] of activations.entries()) {
    if (place) {
      await location.fill(place);
      await objective.selectOption("Herança ou fração ideal");
    }

    const [popup] = await Promise.all([page.waitForEvent("popup"), activate()]);
    await popup.waitForLoadState();
    expect(new URL(popup.url()).origin).toBe("https://wa.me");
    expect(visibleWhatsAppText(whatsappTextFromHref(popup.url()))).toBe(
      place ? `Olá! Quero conversar sobre a regularização do meu imóvel rural.\n\nMunicípio: ${place}.\n\nSituação: Herança ou fração ideal.` : "Olá! Quero conversar sobre a regularização do meu imóvel rural."
    );
    await popup.close();

    const tracked = await events();
    expect(tracked).toHaveLength(index + 1);
    expect(tracked[index]).toMatchObject({ cta_location: "final-cta", gclid: "abc123" });
    expect(JSON.stringify(tracked[index])).not.toMatch(/Município|Bragança|Herança ou fração ideal|wa\.me/i);
    expect(page.url()).toContain("/?gclid=abc123");
  }
});

test("the final CTA has a direct WhatsApp fallback without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    await context.route("https://wa.me/**", (route) => route.fulfill({ body: "WhatsApp" }));
    const page = await context.newPage();
    await page.goto("/");
    const cta = page.getByTestId("section-final-cta").getByRole("link", { name: "Falar com especialista" });
    const [popup] = await Promise.all([page.waitForEvent("popup"), cta.click()]);
    await popup.waitForLoadState();
    expect(new URL(popup.url()).origin).toBe("https://wa.me");
    expect(visibleWhatsAppText(whatsappTextFromHref(popup.url()))).toBe("Olá! Quero conversar sobre a regularização do meu imóvel rural.");
  } finally {
    await context.close();
  }
});

test("a throwing analytics queue does not block form activation", async ({ page, context }) => {
  await context.route("https://wa.me/**", (route) => route.fulfill({ body: "WhatsApp" }));
  await page.goto("/");
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.evaluate(() => {
    window.dataLayer = { push: () => { throw new Error("Tracking unavailable"); } };
  });

  const location = page.getByTestId("section-final-cta").getByLabel("Município do imóvel");
  await location.fill("Bragança Paulista");
  const [popup] = await Promise.all([page.waitForEvent("popup"), location.press("Enter")]);
  await popup.waitForLoadState();
  expect(whatsappTextFromHref(popup.url())).toContain("Município: Bragança Paulista.");
  expect(errors).toEqual([]);
});

test("footer email click pushes supporting contact analytics", async ({ page }) => {
  await page.goto("/?utm_source=google&gclid=abc123");

  const email = page.getByRole("link", { name: "contato@blk.aero" });
  await email.dispatchEvent("click");

  const payload = await page.evaluate(() => {
    const events = Array.isArray(window.dataLayer) ? window.dataLayer : [];
    return events.find((event) => event.event === "email_click");
  });

  expect(payload).toMatchObject({
    event: "email_click",
    email: "contato@blk.aero",
    cta_location: "footer",
    page_path: "/",
    utm_source: "google",
    gclid: "abc123"
  });
  expect(payload.event_timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  expect(payload.landing_page).toBe("/");
  expect(payload.previous_page).toBe("");
});

test("privacy policy email click pushes supporting contact analytics", async ({ page }) => {
  await page.goto("/politica-de-privacidade?utm_source=privacy-test");

  const email = page.getByRole("link", { name: "contato@blk.aero" }).last();
  await email.dispatchEvent("click");

  const payload = await page.evaluate(() => {
    const events = Array.isArray(window.dataLayer) ? window.dataLayer : [];
    return events.find((event) => event.event === "email_click");
  });

  expect(payload).toMatchObject({
    event: "email_click",
    email: "contato@blk.aero",
    page_path: "/politica-de-privacidade",
    utm_source: "privacy-test"
  });
  expect(payload.event_timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  expect(payload.landing_page).toBe("/politica-de-privacidade");
  expect(payload.previous_page).toBe("");
});

test("footer social click pushes supporting contact analytics", async ({ page }) => {
  await page.goto("/?utm_source=linkedin&utm_medium=social");

  const social = page.locator("footer").getByRole("link", { name: "LinkedIn" });
  await social.dispatchEvent("click");

  const payload = await page.evaluate(() => {
    const events = Array.isArray(window.dataLayer) ? window.dataLayer : [];
    return events.find((event) => event.event === "social_click");
  });

  expect(payload).toMatchObject({
    event: "social_click",
    social_platform: "LinkedIn",
    outbound_url: "https://www.linkedin.com/company/blk-aero",
    page_path: "/",
    utm_source: "linkedin",
    utm_medium: "social"
  });
  expect(payload.event_timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  expect(payload.landing_page).toBe("/");
  expect(payload.previous_page).toBe("");
});

test("cross-session cookie fallback preserves attribution after sessionStorage is cleared", async ({
  page
}) => {
  await page.goto("/blog?utm_source=google&utm_medium=cpc&utm_campaign=teste&gclid=abc123");

  const attributionCookie = (await page.context().cookies()).find(
    (cookie) => cookie.name === "blk_cookie_attribution_v1"
  );
  expect(attributionCookie).toBeDefined();
  const secondsUntilExpiry = (attributionCookie?.expires || 0) - Date.now() / 1000;
  expect(secondsUntilExpiry).toBeGreaterThan(6.8 * 24 * 60 * 60);
  expect(secondsUntilExpiry).toBeLessThan(7.1 * 24 * 60 * 60);

  await page.evaluate(() => sessionStorage.clear());

  const blogUrl = page.url();
  await page.goto("/", { referer: blogUrl });

  const cta = page.locator('[data-testid="whatsapp-cta"]').first();
  await cta.dispatchEvent("click");

  const payload = await page.evaluate(() => {
    const events = Array.isArray(window.dataLayer) ? window.dataLayer : [];
    return events.find((event) => event.event === "whatsapp_click");
  });

  expect(payload).toMatchObject({
    gclid: "abc123",
    utm_source: "google",
    utm_medium: "cpc",
    utm_campaign: "teste"
  });
  expect(payload.event_timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  expect(payload.landing_page).toBe("/blog");
  expect(payload.previous_page).toBe("/blog");
});

test("attribution cookie refreshes to a rolling seven day expiry", async ({ page }) => {
  const oneDayFromNow = Math.floor(Date.now() / 1000) + 24 * 60 * 60;
  await page.context().addCookies([
    {
      name: "blk_cookie_attribution_v1",
      value: encodeURIComponent(JSON.stringify({ utm_source: "seeded", gclid: "old-click" })),
      domain: "127.0.0.1",
      path: "/",
      expires: oneDayFromNow,
      httpOnly: false,
      secure: true,
      sameSite: "Lax"
    }
  ]);

  await page.goto("/");

  const cta = page.locator('[data-testid="whatsapp-cta"]').first();
  await cta.dispatchEvent("click");

  const refreshedCookie = (await page.context().cookies()).find(
    (cookie) => cookie.name === "blk_cookie_attribution_v1"
  );
  expect(refreshedCookie).toBeDefined();
  const secondsUntilExpiry = (refreshedCookie?.expires || 0) - Date.now() / 1000;
  expect(secondsUntilExpiry).toBeGreaterThan(6.8 * 24 * 60 * 60);
  expect(secondsUntilExpiry).toBeLessThan(7.1 * 24 * 60 * 60);

  const payload = await page.evaluate(() => {
    const events = Array.isArray(window.dataLayer) ? window.dataLayer : [];
    return events.find((event) => event.event === "whatsapp_click");
  });
  expect(payload).toMatchObject({
    utm_source: "seeded",
    gclid: "old-click"
  });
});

test("external referrer does not populate previous_page analytics", async ({ page }) => {
  await page.goto("/blog?utm_source=google&gclid=abc123");
  await page.goto("/", { referer: "https://example.com/campaign" });

  const cta = page.locator('[data-testid="whatsapp-cta"]').first();
  await cta.dispatchEvent("click");

  const payload = await page.evaluate(() => {
    const events = Array.isArray(window.dataLayer) ? window.dataLayer : [];
    return events.find((event) => event.event === "whatsapp_click");
  });

  expect(payload).toMatchObject({
    event: "whatsapp_click",
    page_path: "/",
    gclid: "abc123"
  });
  expect(payload.previous_page).toBe("");
});
