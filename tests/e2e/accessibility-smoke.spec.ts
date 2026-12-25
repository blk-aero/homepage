import { test, expect } from "@playwright/test";
import { ruralCities, cityPath } from "../../src/lib/rural-cities";

for (const path of ["/", ...ruralCities.map(cityPath)]) {
  test(`keyboard users can reach WhatsApp and use FAQs on ${path}`, async ({ page }) => {
    await page.goto(path);
    const button = page.getByTestId("nav-whatsapp-cta");
    const focus = () => page.evaluate(() => document.activeElement?.getAttribute("data-testid"));
    for (let i = 0; i < 10 && await focus() !== "nav-whatsapp-cta"; i++) await page.keyboard.press("Tab");
    await expect(button).toBeFocused();
    const outline = await button.evaluate(el => getComputedStyle(el).outlineStyle);
    expect(outline).not.toBe("none");
    const headings = await page.locator("h1,h2,h3,h4,h5,h6").evaluateAll(nodes => nodes.map(n => +n.tagName[1]));
    expect(headings[0]).toBe(1);
    expect(headings.filter(x => x === 1)).toHaveLength(1);
    for (let i = 1; i < headings.length; i++) expect(headings[i] - headings[i-1]).toBeLessThanOrEqual(1);
    const details = page.getByTestId("section-faq").locator("details");
    await expect(details).toHaveCount(6);
    const first = details.first();
    await first.locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(first.locator("p")).toBeVisible();
    await page.keyboard.press("Space");
    await expect(first.locator("p")).toBeHidden();
    await expect(page.getByRole("textbox", { name: /Município do imóvel/ })).toBeEditable();
    await expect(page.getByRole("combobox", { name: /Situação do imóvel/ })).toBeEnabled();
  });
}
