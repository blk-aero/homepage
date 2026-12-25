import { expect, test } from "@playwright/test";

import { ruralCities, cityPath } from "../../src/lib/rural-cities";

const primaryRoutes = [
  ...ruralCities.map(cityPath),
  "/politica-de-privacidade/",
  "/",
  "/solucoes/",
  "/cidades/",
  "/blog/",
  "/solucoes/projeto-e-obra/"
];

for (const route of primaryRoutes) {
  test(`primary route ${route} has no uncaught page errors`, async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error.message);
    });

    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    expect(pageErrors).toEqual([]);
  });
}

for (const stored of ["null", "[1]", '"scalar"', "{", '{"utm_source":7,"event":"other"}']) {
  test(`invalid session attribution ${stored} falls back to the first-touch cookie`, async ({ page, context }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript((value) => sessionStorage.setItem("blk_attribution_v1", value), stored);
    await context.addCookies([{
      name: "blk_cookie_attribution_v1",
      value: encodeURIComponent(JSON.stringify({ utm_source: "google", gclid: "first-click" })),
      domain: "127.0.0.1",
      path: "/"
    }]);
    await page.goto("/?utm_source=linkedin&utm_medium=social");

    const cta = page.getByTestId("nav-whatsapp-cta");
    await cta.evaluate((link) => link.addEventListener("click", (event) => event.preventDefault(), { once: true }));
    await cta.dispatchEvent("click");
    const tracked = await page.evaluate(() => (Array.isArray(window.dataLayer) ? window.dataLayer : [])
      .find((event) => event.event === "whatsapp_click"));
    expect(tracked).toMatchObject({ utm_source: "google", utm_medium: "social", gclid: "first-click" });
    expect(tracked).not.toHaveProperty("0");
    expect(errors).toEqual([]);
  });
}

test("blocked session storage and malformed cookies keep contact working", async ({ page, context }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    const blocked = () => { throw new DOMException("Blocked storage", "SecurityError"); };
    Object.defineProperty(window, "sessionStorage", { get: blocked });
  });
  await context.addCookies(["blk_cookie_attribution_v1", "blk_cookie_landing_page_v1"].map((name) => ({
    name,
    value: "%E0%A4%A",
    domain: "127.0.0.1",
    path: "/"
  })));
  await page.goto("/?utm_source=google");

  const section = page.getByTestId("section-final-cta");
  await section.getByLabel("Município do imóvel").fill("Bragança Paulista");
  const cta = section.getByRole("link", { name: "Falar com especialista" });
  await expect(cta).toHaveAttribute("href", /Bragan%C3%A7a%20Paulista/);
  await cta.evaluate((link) => link.addEventListener("click", (event) => event.preventDefault(), { once: true }));
  await cta.dispatchEvent("click");
  const tracked = await page.evaluate(() => (Array.isArray(window.dataLayer) ? window.dataLayer : [])
    .find((event) => event.event === "whatsapp_click"));
  expect(tracked).toMatchObject({ cta_location: "final-cta", landing_page: "/", utm_source: "google" });
  expect(errors).toEqual([]);
});

test("simple cookie notice is dismissed with OK", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => {
    pageErrors.push(error.message);
  });

  await page.goto("/");
  await page.evaluate(() => {
    localStorage.removeItem("blk_cookie_notice_v2");
    window.dataLayer = [];
  });
  await page.reload();

  const notice = page.locator("#cookie-notice");
  await expect(notice).toBeVisible();
  await expect(notice).not.toContainText("concorda");
  const events = () => page.evaluate(() => (Array.isArray(window.dataLayer) ? window.dataLayer : []).map(e => e.event));
  const before = await events();
  expect(before.filter(name => name === "gtm.js")).toHaveLength(1);
  expect(before).not.toContain("whatsapp_click");
  await expect(notice).toContainText("Usamos cookies desde a abertura da página");
  await expect(notice.getByRole("link", { name: "Política de Privacidade" })).toHaveAttribute(
    "href",
    "/politica-de-privacidade/"
  );

  await page.getByRole("button", { name: "OK" }).click();
  await expect(notice).toBeHidden();

  expect(await events()).toEqual(before);
  const stored = await page.evaluate(() => localStorage.getItem("blk_cookie_notice_v2"));
  expect(stored).toBe("dismissed");
  expect(pageErrors).toEqual([]);
});

test("simple cookie notice still works when localStorage is blocked", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => {
    pageErrors.push(error.message);
  });

  await page.addInitScript(() => {
    const storageError = new DOMException("Blocked storage", "SecurityError");
    Storage.prototype.getItem = () => {
      throw storageError;
    };
    Storage.prototype.setItem = () => {
      throw storageError;
    };
  });

  await page.goto("/");

  const notice = page.locator("#cookie-notice");
  await expect(notice).toBeVisible();
  await page.getByRole("button", { name: "OK" }).click();
  await expect(notice).toBeHidden();
  expect(pageErrors).toEqual([]);
});

test("dismissed simple cookie notice stays hidden on later page loads", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => {
    pageErrors.push(error.message);
  });

  await page.goto("/");
  await page.evaluate(() => {
    localStorage.setItem("blk_cookie_notice_v2", "dismissed");
    window.dataLayer = [];
  });
  await page.reload();

  await expect(page.locator("#cookie-notice")).toBeHidden();
  expect(pageErrors).toEqual([]);
});

test("gtm consent defaults are granted for the simple cookie notice policy", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => {
    pageErrors.push(error.message);
  });

  await page.goto("/");
  await page.evaluate(() => {
    window.dataLayer = [];
  });
  await page.reload();

  const consentCommand = await page.evaluate(() => {
    const events = Array.isArray(window.dataLayer) ? window.dataLayer : [];
    for (const event of events) {
      const values = Array.isArray(event) ? event : Object.values(event);
      if (values[0] === "consent" && values[1] === "default") return values;
    }
    return undefined;
  });

  expect(consentCommand?.[2]).toMatchObject({
    ad_storage: "granted",
    analytics_storage: "granted",
    ad_user_data: "granted",
    ad_personalization: "granted"
  });
  expect(pageErrors).toEqual([]);
});
