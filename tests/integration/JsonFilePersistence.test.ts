import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createContainer } from "../../src/infrastructure/container.js";

describe("JsonFile Persistence & Presenter Integration", () => {
  const tempDirs: string[] = [];

  afterEach(async () => {
    for (const dir of tempDirs) {
      await rm(dir, { recursive: true, force: true });
    }
    tempDirs.length = 0;
  });

  it("persists budgets and expenses across container restarts", async () => {
    const dir = await mkdtemp(join(tmpdir(), "expense-tracker-test-"));
    tempDirs.push(dir);
    const dataFilePath = join(dir, "store.json");

    // First session: define budget and register expense
    const session1 = createContainer({
      storageType: "file",
      dataFilePath,
      outputFormat: "text",
    });
    const budgetRes = await session1.controller.run(["set-budget", "Educación", "400"]);
    expect(budgetRes.exitCode).toBe(0);

    const addRes = await session1.controller.run([
      "add-expense",
      "290",
      "Educación",
      "2026-12-01",
      "Matrícula taller",
    ]);
    expect(addRes.exitCode).toBe(0);
    expect(addRes.output).toContain("CERCA DEL LÍMITE");

    // Second session (new container, same file): data must still be there
    const session2 = createContainer({
      storageType: "file",
      dataFilePath,
      outputFormat: "json",
    });
    const summaryRes = await session2.controller.run(["summary", "2026-12"]);
    expect(summaryRes.exitCode).toBe(0);

    const parsed = JSON.parse(summaryRes.output);
    expect(parsed.status).toBe("ok");
    expect(parsed.data.owner).toBe("Mauricio David Aguilar Rios");
    const edu = parsed.data.categories.find(
      (c: { category: string }) => c.category === "Educación",
    );
    expect(edu.totalSpent).toBe(290);
    expect(edu.budget).toBe(400);
    expect(edu.status).toBe("CERCA DEL LÍMITE");
  });

  it("returns clear business error messages in text and json formats", async () => {
    const dir = await mkdtemp(join(tmpdir(), "expense-tracker-err-"));
    tempDirs.push(dir);
    const dataFilePath = join(dir, "store.json");

    const textApp = createContainer({
      storageType: "memory",
      dataFilePath,
      outputFormat: "text",
    });
    const errText = await textApp.controller.run([
      "add-expense",
      "350",
      "Alimentación",
      "2026-12-01",
      "Exceso",
    ]);
    expect(errText.exitCode).toBe(1);
    expect(errText.output).toContain("300 Bs");

    const jsonApp = createContainer({
      storageType: "memory",
      dataFilePath,
      outputFormat: "json",
    });
    const errJson = await jsonApp.controller.run([
      "add-expense",
      "100",
      "Inexistente",
      "2026-12-01",
      "Prueba",
    ]);
    expect(errJson.exitCode).toBe(1);
    const parsed = JSON.parse(errJson.output);
    expect(parsed.status).toBe("error");
    expect(parsed.message).toContain("Categorías permitidas");
  });

  it("displays owner name in text output", async () => {
    const dir = await mkdtemp(join(tmpdir(), "expense-tracker-owner-"));
    tempDirs.push(dir);
    const app = createContainer({
      storageType: "memory",
      dataFilePath: join(dir, "store.json"),
      outputFormat: "text",
    });
    const res = await app.controller.run(["summary", "2026-12"]);
    expect(res.exitCode).toBe(0);
    expect(res.output).toContain("Mauricio David Aguilar Rios");
  });
});
