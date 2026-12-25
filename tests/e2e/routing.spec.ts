import { test, expect } from "@playwright/test";
import { cityPath, ruralCities } from "../../src/lib/rural-cities";

for (const path of ["/sobre"]) {
  test(`${path} route is removed`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
  });
}

test("/politica-de-privacidade renders the privacy policy page", async ({ page }) => {
  const response = await page.goto("/politica-de-privacidade");
  expect(response?.status()).toBe(200);

  await expect(page.getByRole("heading", { level: 1, name: "Política de Privacidade" })).toBeVisible();
  await expect(page).toHaveTitle(/Política de Privacidade - BLK Aero/);
  await expect(page.getByText("Google Tag Manager")).toBeVisible();
  await expect(page.getByText("Meta Pixel")).toBeVisible();
});

const temporaryRoutes = [
  "/solucoes",
  "/cidades",
  "/blog",
  "/solucoes/projeto-e-obra",
  "/solucoes/regularizacao-rural",
  "/solucoes/regularizacao-urbana",
  "/solucoes/volumetria-e-medicao",
  "/solucoes/monitoramento-e-inteligencia-geografica"
];

for (const path of temporaryRoutes) {
  test(`${path} renders the temporary construction page`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex,follow");
    await expect(page.getByText("Esta página está em construção.")).toBeVisible();
    await expect(page.getByRole("link", { name: /Conheça o trabalho/ })).toHaveAttribute("href", "/");
    await expect(page.getByTestId("whatsapp-cta")).toHaveCount(0);
  });
}

for (const path of [
  "/servicos/georreferenciamento-de-imovel-rural",
  "/servicos/georreferenciamento-de-imovel-rural/jacarei-sp",
  "/cidades/jacarei-sp",
  "/blog/post-1",
  "/cases/case-1",
  "/ofertas/guia-georreferenciamento"
]) {
  test(`${path} legacy route is removed`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
  });
}

for (const city of ruralCities) {
  const path = cityPath(city);
  test(`the home page links to the full ${city.name} owner page`, async ({ page }) => {
    await page.goto("/");
    const link = page.locator(`a[href="${path}"]`);
    await expect(link).toHaveText(new RegExp(city.name));
    await link.click();
    expect(new URL(page.url()).pathname).toBe(path);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(city.name);
    await expect(page.getByRole("link", { name: city.tool })).toHaveAttribute("href", city.source);
    await expect(page.getByRole("link", { name: "Ver outros municípios" })).toHaveAttribute("href", "/#atendimento");
  });

  for (const hash of ["#venda", "#heranca", ""]) {
    test(`${path}${hash} preserves query parameters and shows the selected offer`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 740 });
      const query = "?utm_source=google&utm_medium=cpc&gclid=local-check&wbraid=test-one&gbraid=test-two";
      const url = path + query + hash;
      const response = await page.goto(url);
      expect(response?.status()).toBe(200);
      const current = new URL(page.url());
      expect(current.pathname + current.search + current.hash).toBe(url);
      const heading = hash ? page.locator(hash + " h3") : page.getByRole("heading", { level: 1 });
      await expect(heading).toBeInViewport();
      const header = await page.locator("header").boundingBox();
      const box = await heading.boundingBox();
      expect(box!.y).toBeGreaterThanOrEqual(header!.y + header!.height - 1);
      await expect(page.getByTestId("nav-whatsapp-cta")).toBeInViewport();
    });
  }
}

test("navigation on supporting pages returns to working home sections", async ({ page }) => {
  await page.goto("/politica-de-privacidade/");
  await page.getByRole("navigation").getByRole("link", { name: "Seu imóvel" }).click();
  await expect(page.locator("#situacoes h2")).toBeInViewport();
});
