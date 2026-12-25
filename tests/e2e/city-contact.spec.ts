import { expect, test } from "@playwright/test";
import { ruralCities, cityPath } from "../../src/lib/rural-cities";

const locations = ["nav", "home-hero", "triage-section", "final-cta", "footer"];
for (const city of [undefined, ...ruralCities]) {
  const path = city ? cityPath(city) : "/";
  for (const mobile of [false, true]) {
    test(`one WhatsApp action with controlled data per activation on ${mobile ? "touch" : "desktop"} ${path}`, async ({ browser }) => {
      const context = await browser.newContext({
        hasTouch: mobile, isMobile: mobile,
        viewport: mobile ? { width: 375, height: 740 } : { width: 1366, height: 800 }
      });
      try {
        await context.route("https://wa.me/**", route => route.fulfill({ contentType: "text/plain", body: "Test destination" }));
        const page = await context.newPage();
        const errors: string[] = [];
        page.on("pageerror", error => errors.push(error.message));
        await page.goto(path + "?utm_source=google&utm_medium=cpc&gclid=local-only");
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator("a[data-whatsapp-link]")).toHaveCount(5);
        const raw = () => page.evaluate(() => (Array.isArray(window.dataLayer) ? window.dataLayer : [])
          .filter(event => event.event === "whatsapp_click"));
        expect(await raw()).toEqual([]);
        const input = page.getByLabel("Município do imóvel");
        const select = page.getByLabel("Situação do imóvel");
        const sample = "Teste Ação & Árvore #15";
        let actions = 0;
        let windows = 0;
        page.on("popup", () => { windows++; });
        const check = async (position: string, method: "pointer" | "keyboard" | "submit", filled = false) => {
          const link = page.locator(`a[data-whatsapp-link][data-cta-location="${position}"]`);
          await expect(link).toBeVisible();
          const href = new URL((await link.getAttribute("href"))!);
          expect(href.origin).toBe("https://wa.me");
          expect(href.pathname).toBe("/5512988062737");
          expect(href.searchParams.has("text")).toBe(true);
          const message = href.searchParams.get("text")!;
          expect(message.includes(sample)).toBe(filled);
          expect(message.includes("Herança ou fração ideal")).toBe(filled);
          expect(message).not.toMatch(/local-only|utm_|gclid/);
          const [popup] = await Promise.all([
            page.waitForEvent("popup"),
            method === "submit" ? input.press("Enter") : method === "keyboard" ? link.press("Enter") : mobile ? link.tap() : link.click()
          ]);
          await popup.waitForLoadState();
          expect(popup.url()).toBe(href.href);
          await popup.close();
          const events = await raw();
          expect(events).toHaveLength(++actions);
          expect(windows).toBe(actions);
          expect(events.at(-1)).toMatchObject({
            event: "whatsapp_click", cta_location: position, service: "regularizacao-rural",
            page_path: path, landing_page: path, utm_source: "google", utm_medium: "cpc", gclid: "local-only"
          });
          expect(events.at(-1)?.city).toBe(city?.slug);
          expect(JSON.stringify(events)).not.toMatch(/Árvore|Herança|A%C3%A7|wa\.me|link_url|message|objective|Situação/);
        };
        for (const key of locations) {
          await check(key, "pointer");
          await check(key, "keyboard");
        }
        await check("final-cta", "submit");
        await input.fill(sample);
        await select.selectOption("Herança ou fração ideal");
        for (const method of ["pointer", "keyboard", "submit"] as const) await check("final-cta", method, true);
        await select.selectOption("");
        await input.clear();
        await check("final-cta", "submit");
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
  }
}
