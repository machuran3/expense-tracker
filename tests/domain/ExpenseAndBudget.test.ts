import { describe, expect, it } from "vitest";
import {
  ALERT_THRESHOLD_PERCENT,
  CARNET_ID,
  D1,
  D2,
  MAX_EXPENSE_AMOUNT_BS,
  OWNER_NAME,
} from "../../src/domain/BusinessRules.js";
import { Budget } from "../../src/domain/Budget.js";
import { DomainError } from "../../src/domain/DomainError.js";
import { Expense } from "../../src/domain/Expense.js";

describe("Domain Rules & Entities", () => {
  it("calculates personalized rules from carnet 8577622", () => {
    expect(OWNER_NAME).toBe("Mauricio David Aguilar Rios");
    expect(CARNET_ID).toBe("8577622");
    expect(D1).toBe(2);
    expect(D2).toBe(2);
    expect(ALERT_THRESHOLD_PERCENT).toBe(72);
    expect(MAX_EXPENSE_AMOUNT_BS).toBe(300);
  });

  it("creates a valid expense within allowed limits", () => {
    const expense = Expense.create({
      id: "exp-1",
      amount: 150,
      category: "Alimentación",
      date: "2026-12-02",
      description: "Almuerzo universitario",
      referenceDate: "2026-12-02",
    });

    expect(expense.amount).toBe(150);
    expect(expense.category).toBe("Alimentación");
    expect(expense.month).toBe("2026-12");
  });

  it("rejects expense with amount <= 0", () => {
    expect(() =>
      Expense.create({
        id: "exp-2",
        amount: 0,
        category: "Transporte",
        date: "2026-12-02",
        description: "Pasaje",
        referenceDate: "2026-12-02",
      }),
    ).toThrow(DomainError);
  });

  it("rejects expense exceeding maximum amount of 300 Bs", () => {
    expect(() =>
      Expense.create({
        id: "exp-3",
        amount: 301,
        category: "Educación",
        date: "2026-12-02",
        description: "Libro técnico",
        referenceDate: "2026-12-02",
      }),
    ).toThrow(/300 Bs/);
  });

  it("rejects expense with unknown category", () => {
    expect(() =>
      Expense.create({
        id: "exp-4",
        amount: 50,
        category: "Mascotas",
        date: "2026-12-02",
        description: "Comida",
        referenceDate: "2026-12-02",
      }),
    ).toThrow(DomainError);
  });

  it("rejects expense with future date", () => {
    expect(() =>
      Expense.create({
        id: "exp-5",
        amount: 50,
        category: "Transporte",
        date: "2026-12-10",
        description: "Viaje futuro",
        referenceDate: "2026-12-02",
      }),
    ).toThrow(/no puede ser futura/);
  });

  it("rejects expense with empty description", () => {
    expect(() =>
      Expense.create({
        id: "exp-6",
        amount: 50,
        category: "Vivienda",
        date: "2026-12-02",
        description: "   ",
        referenceDate: "2026-12-02",
      }),
    ).toThrow(DomainError);
  });

  it("creates a valid budget and allows updating", () => {
    const budget = Budget.create({ category: "Alimentación", monthlyLimit: 500 });
    expect(budget.category).toBe("Alimentación");
    expect(budget.monthlyLimit).toBe(500);
  });

  it("rejects budget with amount <= 0 or invalid category", () => {
    expect(() => Budget.create({ category: "Alimentación", monthlyLimit: -10 })).toThrow(
      DomainError,
    );
    expect(() => Budget.create({ category: "Viajes", monthlyLimit: 200 })).toThrow(DomainError);
  });
});
