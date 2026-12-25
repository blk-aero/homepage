import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { findBuiltHtmlFiles, staleBuildInputs } from "./built-output";
import { cityPath, ruralCities } from "../../src/lib/rural-cities";
import { homepageClusters } from "../../src/lib/homepage-clusters";

const site = process.env.SITE_URL ?? "http://localhost:4321";
const readPage = (path: string) => readFileSync(`dist${path}index.html`, "utf8");
const destinations = ["/", ...ruralCities.map(cityPath)];
const unfinished = ["/solucoes/", "/blog/", "/cidades/", ...homepageClusters.map(c => c.detailPath)];
const published = [...destinations, "/politica-de-privacidade/"];

describe("crawlable built HTML foundation", () => {
  it("builds only the approved pages, each with its own title, description and canonical", () => {
    const paths = [...published, ...unfinished];
    expect(findBuiltHtmlFiles("dist").sort()).toEqual(paths.map(path => `dist${path}index.html`).sort());
    const titles = new Set();
    const descriptions = new Set();
    for (const path of paths) {
      const html = readPage(path);
      expect(html).toContain(`<link rel="canonical" href="${new URL(path, site)}"`);
      expect(html).toContain(`<meta property="og:url" content="${new URL(path, site)}"`);
      expect(html).toContain('<meta property="og:title"');
      expect(html.match(/<h1[ >]/g)).toHaveLength(1);
      expect(html).not.toMatch(/href="\/(solucoes|blog|cidades)\//);
      if (published.includes(path)) {
        expect(html).not.toMatch(/noindex/i);
        expect(html).toMatch(/<title>[^<]+<\/title>/);
        expect(html).toMatch(/<meta name="description" content="[^"]+"/);
        titles.add(html.match(/<title>[^<]+/)?.[0]);
        descriptions.add(html.match(/<meta name="description" content="[^"]+"/)?.[0]);
      } else {
        expect(html).toContain('<meta name="robots" content="noindex,follow"');
        expect(html).toContain('Conheça o trabalho da BLK em regularização rural');
        expect(html).toContain('href="/"');
      }
    }
    expect(titles.size).toBe(published.length);
    expect(descriptions.size).toBe(published.length);
  });

  it("lists only published routes in the sitemap and lets crawlers see the noindex instruction", () => {
    const sitemap = readFileSync("dist/sitemap-0.xml", "utf8");
    const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]).sort();
    expect(urls).toEqual(published.map(p => new URL(p, site).href).sort());
    const robots = readFileSync("dist/robots.txt", "utf8");
    expect(robots).toContain("Allow: /");
    expect(robots).not.toContain("Disallow:");
    expect(robots).toContain(new URL("/sitemap-index.xml", site).href);
  });

  for (const path of destinations) {
    it(`renders the full owner journey and contact links at ${path} without JavaScript`, () => {
      expect(staleBuildInputs(`dist${path}index.html`, [
        "src/pages", "src/components", "src/layouts", "src/lib", "src/content", "src/styles", "astro.config.mjs"
      ])).toEqual([]);
      const html = readPage(path);
      for (const fragment of [
        "Regularização fundiária", 'id="venda"', "Venda ou negociação com loteador",
        'id="heranca"', "Herança ou fração ideal", "Diferenças entre a área e os documentos",
        "Converse com a BLK sobre o seu imóvel", "Conversa inicial gratuita", "parceiro responsável",
        "Ilustração de levantamento rural", "Ilustração sem escala", 'href="/politica-de-privacidade/"',
        'data-cta-location="home-hero"', 'data-final-whatsapp-submit', "Município do imóvel (opcional)",
        "Situação do imóvel (opcional)", "GTM-WL3NKNLP"
      ]) expect(html, path).toContain(fragment);
      expect(html.match(/href="https:\/\/wa\.me\/\d+/g)).toHaveLength(5);
      expect(html).not.toMatch(/R\$|20 minutos|Categoria A|portfolio-skeleton|carousel|Visualização e Compartilhamento|concorda com/);
      const city = ruralCities.find(c => cityPath(c) === path);
      if (city) {
        expect(html).toContain(city.question);
        expect(html).toContain(city.name);
        expect(html).toContain(city.caption);
        expect(html).toContain(`href="${city.source}"`);
        expect(html).toContain(`data-city="${city.slug}"`);
      } else {
        for (const item of ruralCities) expect(html).toContain(`href="${cityPath(item)}"`);
      }
    });
  }

  it("documents the crawlable built HTML foundation check in the testing guide", () => {
    const guide = readFileSync("docs/agents/testing.md", "utf8");
    expect(guide).toContain("crawlable built HTML foundation check");
    expect(guide).toContain("tests/config/crawlable-built-html.test.ts");
  });
});
