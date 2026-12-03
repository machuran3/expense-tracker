import { describe, expect, it } from "vitest";
import { InMemoryBudgetRepository } from "../../src/adapters/repositories/InMemoryBudgetRepository.js";
import { InMemoryExpenseRepository } from "../../src/adapters/repositories/InMemoryExpenseRepository.js";
import { GetMonthlySummaryUseCase } from "../../src/application/use-cases/GetMonthlySummaryUseCase.js";
import { ListExpensesUseCase } from "../../src/application/use-cases/ListExpensesUseCase.js";
import { RegisterExpenseUseCase } from "../../src/application/use-cases/RegisterExpenseUseCase.js";
import { SetBudgetUseCase } from "../../src/application/use-cases/SetBudgetUseCase.js";

function createTestUseCases() {
  const expenseRepo = new InMemoryExpenseRepository();
  const budgetRepo = new InMemoryBudgetRepository();
  let seq = 1;
  return {
    setBudget: new SetBudgetUseCase(budgetRepo),
    registerExpense: new RegisterExpenseUseCase(expenseRepo, budgetRepo, () => `exp-${seq++}`),
    listExpenses: new ListExpensesUseCase(expenseRepo),
    getMonthlySummary: new GetMonthlySummaryUseCase(expenseRepo, budgetRepo),
  };
}

describe("Application Use Cases (InMemory)", () => {
  it("defines and updates a monthly category budget", async () => {
    const { setBudget } = createTestUseCases();

    const created = await setBudget.execute({ category: "Alimentación", monthlyLimit: 500 });
    expect(created.updated).toBe(false);
    expect(created.monthlyLimit).toBe(500);

    const updated = await setBudget.execute({ category: "Alimentación", monthlyLimit: 600 });
    expect(updated.updated).toBe(true);
    expect(updated.monthlyLimit).toBe(600);
  });

  it("registers expense without alert when below 72% threshold", async () => {
    const { setBudget, registerExpense } = createTestUseCases();
    await setBudget.execute({ category: "Transporte", monthlyLimit: 500 });

    const res = await registerExpense.execute({
      amount: 100,
      category: "Transporte",
      date: "2026-12-01",
      description: "Recarga tarjeta teleférico",
      referenceDate: "2026-12-02",
    });

    expect(res.alert).toBeNull();
    expect(res.monthlyCategoryTotal).toBe(100);
  });

  it("emits CERCA DEL LÍMITE alert when reaching >= 72% of budget", async () => {
    const { setBudget, registerExpense } = createTestUseCases();
    await setBudget.execute({ category: "Alimentación", monthlyLimit: 200 });

    // 144 Bs is exactly 72% of 200 Bs
    const res = await registerExpense.execute({
      amount: 144,
      category: "Alimentación",
      date: "2026-12-01",
      description: "Compra semanal",
      referenceDate: "2026-12-02",
    });

    expect(res.alert).toBe("CERCA DEL LÍMITE");
    expect(res.monthlyCategoryTotal).toBe(144);
  });

  it("emits EXCEDIDO alert when exceeding 100% of budget and still registers expense", async () => {
    const { setBudget, registerExpense, listExpenses } = createTestUseCases();
    await setBudget.execute({ category: "Entretenimiento", monthlyLimit: 200 });

    await registerExpense.execute({
      amount: 120,
      category: "Entretenimiento",
      date: "2026-12-01",
      description: "Cine y pipocas",
      referenceDate: "2026-12-02",
    });

    const res = await registerExpense.execute({
      amount: 100,
      category: "Entretenimiento",
      date: "2026-12-02",
      description: "Concierto local",
      referenceDate: "2026-12-02",
    });

    expect(res.alert).toBe("EXCEDIDO");
    expect(res.monthlyCategoryTotal).toBe(220);

    const listed = await listExpenses.execute({ month: "2026-12", category: "Entretenimiento" });
    expect(listed.count).toBe(2);
    expect(listed.totalAmount).toBe(220);
  });

  it("registers expense without alert when category has no budget", async () => {
    const { registerExpense } = createTestUseCases();

    const res = await registerExpense.execute({
      amount: 180,
      category: "Educación",
      date: "2026-12-02",
      description: "Curso en línea",
      referenceDate: "2026-12-02",
    });

    expect(res.monthlyBudget).toBeNull();
    expect(res.alert).toBeNull();
  });

  it("lists expenses for a month with optional category filter", async () => {
    const { registerExpense, listExpenses } = createTestUseCases();

    await registerExpense.execute({
      amount: 80,
      category: "Alimentación",
      date: "2026-12-01",
      description: "Cena",
      referenceDate: "2026-12-02",
    });
    await registerExpense.execute({
      amount: 50,
      category: "Transporte",
      date: "2026-12-02",
      description: "Taxi",
      referenceDate: "2026-12-02",
    });
    await registerExpense.execute({
      amount: 90,
      category: "Transporte",
      date: "2026-11-28",
      description: "Mes anterior",
      referenceDate: "2026-12-02",
    });

    const decAll = await listExpenses.execute({ month: "2026-12" });
    expect(decAll.count).toBe(2);
    expect(decAll.totalAmount).toBe(130);

    const decTransport = await listExpenses.execute({ month: "2026-12", category: "Transporte" });
    expect(decTransport.count).toBe(1);
    expect(decTransport.totalAmount).toBe(50);
  });

  it("builds monthly summary with OK, CERCA DEL LÍMITE, EXCEDIDO and SIN PRESUPUESTO", async () => {
    const { setBudget, registerExpense, getMonthlySummary } = createTestUseCases();

    await setBudget.execute({ category: "Alimentación", monthlyLimit: 400 });
    await setBudget.execute({ category: "Transporte", monthlyLimit: 100 });
    await setBudget.execute({ category: "Entretenimiento", monthlyLimit: 100 });
    // Vivienda and Educación remain without budget

    await registerExpense.execute({
      amount: 100,
      category: "Alimentación",
      date: "2026-12-01",
      description: "Mercado",
      referenceDate: "2026-12-02",
    }); // 25% -> OK

    await registerExpense.execute({
      amount: 75,
      category: "Transporte",
      date: "2026-12-01",
      description: "Gasolina",
      referenceDate: "2026-12-02",
    }); // 75% -> CERCA DEL LÍMITE

    await registerExpense.execute({
      amount: 120,
      category: "Entretenimiento",
      date: "2026-12-02",
      description: "Streaming y juegos",
      referenceDate: "2026-12-02",
    }); // 120% -> EXCEDIDO

    const summary = await getMonthlySummary.execute({ month: "2026-12" });
    const byCat = Object.fromEntries(summary.categories.map((c) => [c.category, c]));

    expect(byCat["Alimentación"].status).toBe("OK");
    expect(byCat["Alimentación"].remaining).toBe(300);
    expect(byCat["Transporte"].status).toBe("CERCA DEL LÍMITE");
    expect(byCat["Entretenimiento"].status).toBe("EXCEDIDO");
    expect(byCat["Entretenimiento"].remaining).toBe(-20);
    expect(byCat["Vivienda"].status).toBe("SIN PRESUPUESTO");
    expect(byCat["Vivienda"].budget).toBeNull();
  });
});
