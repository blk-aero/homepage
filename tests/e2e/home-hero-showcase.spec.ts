import { expect, test } from "@playwright/test";
import { ruralCities, cityPath } from "../../src/lib/rural-cities";

for (const path of ["/", ...ruralCities.map(cityPath)]) {
  test(`a single responsive survey illustration and the service journey fit ${path}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await page.goto(path);
    const hero = page.getByTestId("section-hero");
    const image = hero.getByRole("img");
    await expect(image).toHaveCount(1);
    await expect(image).toHaveAttribute("alt", /Perímetro.*divisas/);
    await expect(image).toHaveAttribute("loading", "eager");
    await expect(image).toHaveAttribute("fetchpriority", "high");
    await expect(image).toHaveAttribute("sizes", /540px/);
    await expect(image).toHaveAttribute("srcset", /360w.*720w.*1024w/);
    await expect(hero.getByText(/Ilustração de levantamento rural/)).toBeVisible();
    await expect(hero.getByRole("link", { name: "Falar com especialista" })).toBeVisible();
    await expect(page.locator("main img")).toHaveCount(1);
    await expect(page.locator("main figure")).toHaveCount(2);
    const size = await image.evaluate((node: HTMLImageElement) => [node.naturalWidth, node.width, +node.getAttribute("width")!, +node.getAttribute("height")!]);
    expect(size.every(n => n > 0)).toBe(true);
    expect(size[0]).toBeGreaterThanOrEqual(size[1] * 0.9);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe("light");
    await expect(page.locator("main article")).toHaveCount(3);
    await expect(page.locator("#processo li")).toHaveCount(4);
    await expect(page.getByTestId("section-deliverables")).toContainText("Conferência dos documentos");
    for (const width of [320, 375, 768, 912, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path + " at " + width).toBeLessThanOrEqual(width);
      const header = await page.locator("header").boundingBox();
      expect(header!.height).toBeLessThan(88);
      const logo = await page.locator("header img").boundingBox();
      const heading = await hero.getByRole("heading", { level: 1 }).boundingBox();
      const footer = await page.locator("footer img").boundingBox();
      expect(logo!.x).toBeCloseTo(heading!.x);
      expect(footer!.x).toBeCloseTo(heading!.x);
      const action = await hero.getByRole("link", { name: "Falar com especialista" }).boundingBox();
      expect(action!.height).toBeGreaterThanOrEqual(44);
      expect(action!.y + action!.height).toBeLessThanOrEqual(800);
    }
  });
}
