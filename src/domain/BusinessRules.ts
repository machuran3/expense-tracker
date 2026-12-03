export const OWNER_NAME = "Mauricio David Aguilar Rios";
export const CARNET_ID = "8577622";
export const D1 = 2; // Último dígito del carnet 8577622
export const D2 = 2; // Penúltimo dígito del carnet 8577622

export const ALERT_THRESHOLD_PERCENT = 70 + D1; // 72 %
export const MAX_EXPENSE_AMOUNT_BS = (D2 + 1) * 100; // 300 Bs

export const EXPENSE_CATEGORIES = [
  "Alimentación",
  "Transporte",
  "Vivienda",
  "Educación",
  "Entretenimiento",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export type BudgetStatus = "OK" | "CERCA DEL LÍMITE" | "EXCEDIDO" | "SIN PRESUPUESTO";

export type ExpenseAlert = "CERCA DEL LÍMITE" | "EXCEDIDO" | null;

export function isValidCategory(value: string): value is ExpenseCategory {
  return (EXPENSE_CATEGORIES as readonly string[]).includes(value);
}

export function evaluateBudgetStatus(
  totalSpent: number,
  budgetAmount: number | null,
): BudgetStatus {
  if (budgetAmount === null) {
    return "SIN PRESUPUESTO";
  }
  const usagePercent = (totalSpent / budgetAmount) * 100;
  if (usagePercent > 100) {
    return "EXCEDIDO";
  }
  if (usagePercent >= ALERT_THRESHOLD_PERCENT) {
    return "CERCA DEL LÍMITE";
  }
  return "OK";
}

export function evaluateExpenseAlert(
  totalSpent: number,
  budgetAmount: number | null,
): ExpenseAlert {
  const status = evaluateBudgetStatus(totalSpent, budgetAmount);
  if (status === "EXCEDIDO" || status === "CERCA DEL LÍMITE") {
    return status;
  }
  return null;
}
