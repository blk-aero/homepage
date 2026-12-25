import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";

describe("project scripts", () => {
  it("defines required scripts", () => {
    const pkg = JSON.parse(readFileSync("package.json", "utf8"));
    expect(pkg.scripts).toMatchObject({
      dev: "astro dev",
      build: "astro build",
      "build:verify": "astro build",
      preview: "astro preview",
      test: "vitest run --exclude tests/config/crawlable-built-html.test.ts --exclude tests/config/public-runtime-guard.test.ts",
      "test:built": "npm run build:verify && vitest run tests/config/crawlable-built-html.test.ts tests/config/public-runtime-guard.test.ts tests/config/public-runtime-source-guard.test.ts tests/config/deployment-release.test.ts",
      "test:e2e": "playwright test"
    });
  });

  it("runs Playwright against the built preview server", () => {
    const config = readFileSync("playwright.config.ts", "utf8");
    expect(config).toContain("npm run build:verify && npm run preview -- --host 127.0.0.1 --port 4321 --ignore-lock");
    expect(config).toContain("reuseExistingServer: process.env.PLAYWRIGHT_REUSE_SERVER === \"1\"");
  });

  it("uses a single static local image with a responsive source set", () => {
    const hero = readFileSync("src/components/HomeHeroShowcase.astro", "utf8");
    expect(hero).toContain("blk-hero-e-regularizacao-rural.webp");
    expect(hero).toContain("widths={");
    expect(hero).not.toMatch(/setInterval|carousel|<script/i);
  });
});
