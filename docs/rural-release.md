# Rural website release

Prepared on 25 December 2026. Codex checked the site and municipal sources.
Use the GitHub release commit and Pages run as the deployment record. The site
and ads have separate acceptance checks.

## Scope and source register

All seven pages use `RuralPage` v1, offer v1, original diagram set v1 and
the existing local BLK rural hero illustration. The hand-drawn SVG examples
use no land records, third-party map graphics or customer data. The hero is
the existing BLK repository asset `blk-hero-e-regularizacao-rural.webp`.
All visuals are labelled illustrations. The public sources below support the
municipal guidance. No local office, property-specific boundary or complete
municipal coverage is claimed. Check access from São José dos Campos.

| Page under /regularizacao-rural/ | Content | Local question and source |
| --- | --- | --- |
| braganca-paulista/ | BRA v1 | Partial sale and remaining access. [Municipal maps](https://www.braganca.sp.gov.br/secretarias-municipais/planejamento/mapas-interativos) |
| cacapava/ | CAC v1 | Zone line and property boundary. [Geoprocessing files](https://cacapava.sp.gov.br/geoprocessamento-downloads) |
| taubate/ | TAU v1 | Municipal record and title. [SEPLAN na Mão](https://taubate.sp.gov.br/seplan-na-mao) |
| pindamonhangaba/ | PIN v1 | Neighbourhood names and access. [GeoPinda](https://www.pindamonhangaba.sp.gov.br/noticias/obras-e-planejamento/pindamonhangaba-lanca-ferramenta-geopinda) |
| atibaia/ | ATI v1 | Intended land use. [Municipal planning guidance](https://www.atibaia.sp.gov.br/uso-do-solo) |
| extrema/ | EXT v1 | Road names and access across the state line. [Local maps](https://extrema.mg.gov.br/secretarias/obras/mapas-de-extrema) |

The general page at `/` links to all six. Keep `#venda` and `#heranca` on the
matching city page. The privacy page remains in the sitemap. The eight
unfinished URLs remain available with noindex and a route back home.

## Pre-deployment tests

Node 24.22.3. The before-build reproduction failed on malformed stored
attribution and Enter submission. Tests now include one event per intentional
action, a native link fallback, storage failure and a blocked analytics queue.
Browser tests intercept or block external requests. No real messages are sent.

| Command | Result |
| --- | --- |
| `npm run test -- tests/lib/attribution.test.ts` | 9 passed |
| `npm run test -- tests/config/package-scripts.test.ts` | 3 passed |
| `npm run test -- tests/scripts/indexnow.test.ts` | 2 passed |
| `npm run test -- tests/config/current-surface.test.ts` | 2 passed |
| `npm run test -- tests/lib/homepage-content.test.ts tests/config/site-global.test.ts tests/lib/whatsapp.test.ts` | 13 passed |
| `npm run test -- tests/scripts/gtm-recipe.test.ts` | 5 passed |
| `npm run test` | 53 passed |
| `SITE_URL=https://blk.aero npm run test:built` | 26 passed |
| `npm run test:e2e -- tests/e2e/runtime-smoke.spec.ts tests/e2e/conversion-flow.spec.ts tests/e2e/navigation-whatsapp.spec.ts` | 40 passed |
| `npm run test:e2e -- tests/e2e/routing.spec.ts` | 41 passed |
| `npm run test:e2e` | 110 passed. Covers five contact positions, touch, keyboard and Enter on all destinations |
| `SITE_URL=https://blk.aero npm run build` | 16 pages. IndexNow skipped without a key |
| `SITE_URL=http://127.0.0.1:4321 npm run build:verify`, `npm run preview -- --host 127.0.0.1 --port 4321 --ignore-lock`, `npm run check:links` | 37 links passed locally. Before release, six production canonicals returned 404 on the previous site |
| `git diff --check` | Passed |

Inspected widths from 320 to 1440 pixels. Automated accessibility checks
on the homepage, Bragança, Pindamonhangaba, privacy and an unfinished page
reported no violations at 390 and 1440 pixels. These are sample checks.

Mobile Lighthouse medians from three local, cold runs per page with GTM
requests blocked. The new hero image became the largest visible element.
Font preloads and a smaller image eliminated observed shift on the final runs.
These are lab measurements. They exclude the production tag network.

| Page | Performance | Accessibility | SEO | Largest contentful paint | Layout shift | Transfer |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Previous homepage | 100 | 92 | 100 | 0.90 s | 0.011 | 274 KB |
| Rural homepage | 100 | 100 | 100 | 1.35 s | 0.000 | 97 KB |
| Bragança Paulista | 100 | 100 | 100 | 1.35 s | 0.000 | 97 KB |

## Release checks

Check the [deployed routes and caching](agents/deployment-release.md) and
[measurement](marketing-operations.md) separately. Tag preview or a local
click cannot prove paid credit. A verified client case remains a later addition.
