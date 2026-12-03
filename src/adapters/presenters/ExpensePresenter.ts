import {
  ListExpensesOutput,
  MonthlySummaryOutput,
  RegisterExpenseOutput,
  SetBudgetOutput,
} from "../../application/dtos/ExpenseDtos.js";
import { OWNER_NAME } from "../../domain/BusinessRules.js";

export type OutputFormat = "text" | "json";

export class ExpensePresenter {
  constructor(private readonly format: OutputFormat = "text") {}

  public presentSetBudget(output: SetBudgetOutput): string {
    if (this.format === "json") {
      return JSON.stringify({ status: "ok", data: output }, null, 2);
    }
    const action = output.updated ? "Presupuesto actualizado" : "Presupuesto definido";
    return [
      `=== Control de Gastos Personales | ${output.owner} ===`,
      `${action}: ${output.category} -> ${output.monthlyLimit.toFixed(2)} Bs/mes`,
      `Umbral de alerta configurado: ${output.alertThresholdPercent}%`,
    ].join("\n");
  }

  public presentRegisterExpense(output: RegisterExpenseOutput): string {
    if (this.format === "json") {
      return JSON.stringify({ status: "ok", data: output }, null, 2);
    }
    const lines = [
      `=== Control de Gastos Personales | ${output.owner} ===`,
      `Gasto registrado [${output.expense.id}]:`,
      `  Fecha:       ${output.expense.date}`,
      `  Categoría:   ${output.expense.category}`,
      `  Monto:       ${output.expense.amount.toFixed(2)} Bs`,
      `  Descripción: ${output.expense.description}`,
      `  Acumulado del mes en ${output.expense.category}: ${output.monthlyCategoryTotal.toFixed(2)} Bs` +
        (output.monthlyBudget !== null
          ? ` / ${output.monthlyBudget.toFixed(2)} Bs (umbral ${output.alertThresholdPercent}%)`
          : " (sin presupuesto definido)"),
    ];
    if (output.alert) {
      lines.push(`  ALERTA: ${output.alert}`);
    }
    return lines.join("\n");
  }

  public presentListExpenses(output: ListExpensesOutput): string {
    if (this.format === "json") {
      return JSON.stringify({ status: "ok", data: output }, null, 2);
    }
    const filterText = output.categoryFilter ? ` | Categoría: ${output.categoryFilter}` : "";
    const lines = [`=== Gastos de ${output.month}${filterText} | ${output.owner} ===`];
    if (output.expenses.length === 0) {
      lines.push("No se encontraron gastos registrados para los criterios indicados.");
    } else {
      for (const item of output.expenses) {
        lines.push(
          `- [${item.date}] ${item.category.padEnd(16)} ${item.amount.toFixed(2).padStart(7)} Bs | ${item.description} (${item.id})`,
        );
      }
      lines.push(`Total (${output.count} gastos): ${output.totalAmount.toFixed(2)} Bs`);
    }
    return lines.join("\n");
  }

  public presentMonthlySummary(output: MonthlySummaryOutput): string {
    if (this.format === "json") {
      return JSON.stringify({ status: "ok", data: output }, null, 2);
    }
    const lines = [
      `=== Resumen Mensual (${output.month}) | ${output.owner} ===`,
      `Reglas: Umbral de alerta ${output.alertThresholdPercent}% | Monto máximo por gasto ${output.maxExpenseAmountBs} Bs`,
      "Categoría        | Gastado (Bs) | Presupuesto (Bs) | Restante (Bs) | Estado",
      "-----------------+--------------+------------------+---------------+----------------",
    ];
    for (const item of output.categories) {
      const spent = item.totalSpent.toFixed(2).padStart(12);
      const budget =
        item.budget !== null ? item.budget.toFixed(2).padStart(16) : "               -";
      const remaining =
        item.remaining !== null ? item.remaining.toFixed(2).padStart(13) : "            -";
      lines.push(
        `${item.category.padEnd(16)} | ${spent} | ${budget} | ${remaining} | ${item.status}`,
      );
    }
    lines.push(`Total gastado en el mes: ${output.totalSpentAllCategories.toFixed(2)} Bs`);
    return lines.join("\n");
  }

  public presentError(message: string): string {
    if (this.format === "json") {
      return JSON.stringify({ status: "error", owner: OWNER_NAME, message }, null, 2);
    }
    return `[ERROR] (${OWNER_NAME}) ${message}`;
  }
}
