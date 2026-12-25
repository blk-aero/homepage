import { describe, expect, it } from "vitest";
import { finalContact, questions, situations, technicalWork, processSteps } from "../../src/lib/homepage-content";
import { ruralCities, cityPath } from "../../src/lib/rural-cities";

describe("rural regularization content", () => {
  it("supports owner situations without promising a division, a price or a time", () => {
    expect(situations.map(item => item.id)).toEqual(["venda", "heranca", "divergencia"]);
    expect(finalContact.objectives.map(item => item.value)).toEqual([...situations.map(item => item.title), "Ainda não sei, preciso de orientação"]);
    expect(questions).toHaveLength(6);
    expect(technicalWork).toHaveLength(3);
    expect(processSteps).toHaveLength(4);
    expect(processSteps.at(-1)?.[1]).toContain("parceiro");
    expect(JSON.stringify([questions, situations, technicalWork, processSteps, finalContact, ruralCities]))
      .not.toMatch(/R\$|20\s*min|sem retrabalho|divisão garantida/i);
  });

  it("publishes only the six selected cities with individual sources, diagrams and access guidance", () => {
    expect(ruralCities.map(cityPath).sort()).toEqual([
      "/regularizacao-rural/atibaia/", "/regularizacao-rural/braganca-paulista/",
      "/regularizacao-rural/cacapava/", "/regularizacao-rural/extrema/",
      "/regularizacao-rural/pindamonhangaba/", "/regularizacao-rural/taubate/"
    ]);
    for (const city of ruralCities) {
      expect(city.state).toBe(city.slug === "extrema" ? "MG" : "SP");
      expect(new URL(city.source).hostname).toMatch(/\.gov\.br$/);
      expect(city.description).toContain(city.name);
    }
    for (const field of ["description", "question", "guidance", "source", "diagram", "caption", "access"] as const) {
      expect(new Set(ruralCities.map((city) => city[field])).size).toEqual(6);
    }
  });
});
