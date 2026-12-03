import { GetMonthlySummaryUseCase } from "../../application/use-cases/GetMonthlySummaryUseCase.js";
import { ListExpensesUseCase } from "../../application/use-cases/ListExpensesUseCase.js";
import { RegisterExpenseUseCase } from "../../application/use-cases/RegisterExpenseUseCase.js";
import { SetBudgetUseCase } from "../../application/use-cases/SetBudgetUseCase.js";
import {
  ALERT_THRESHOLD_PERCENT,
  EXPENSE_CATEGORIES,
  MAX_EXPENSE_AMOUNT_BS,
  OWNER_NAME,
} from "../../domain/BusinessRules.js";
import { DomainError } from "../../domain/DomainError.js";
import { ExpensePresenter } from "../presenters/ExpensePresenter.js";

export interface CliDependencies {
  setBudgetUseCase: SetBudgetUseCase;
  registerExpenseUseCase: RegisterExpenseUseCase;
  listExpensesUseCase: ListExpensesUseCase;
  getMonthlySummaryUseCase: GetMonthlySummaryUseCase;
  presenter: ExpensePresenter;
}

export class CliController {
  constructor(private readonly deps: CliDependencies) {}

  public async run(args: string[]): Promise<{ exitCode: number; output: string }> {
    const cleanArgs = args.filter(
      (arg) => !arg.startsWith("--format=") && !arg.startsWith("--storage="),
    );
    const [command, ...rest] = cleanArgs;

    try {
      switch (command) {
        case "set-budget": {
          const [category, amountStr] = rest;
          const monthlyLimit = Number(amountStr);
          if (!category || amountStr === undefined || Number.isNaN(monthlyLimit)) {
            throw new DomainError("Uso: set-budget <categoría> <monto_bs>");
          }
          const result = await this.deps.setBudgetUseCase.execute({ category, monthlyLimit });
          return { exitCode: 0, output: this.deps.presenter.presentSetBudget(result) };
        }

        case "add-expense": {
          const [amountStr, category, date, ...descParts] = rest;
          const amount = Number(amountStr);
          const description = descParts.join(" ");
          if (
            amountStr === undefined ||
            Number.isNaN(amount) ||
            !category ||
            !date ||
            !description
          ) {
            throw new DomainError(
              "Uso: add-expense <monto_bs> <categoría> <YYYY-MM-DD> <descripción>",
            );
          }
          const result = await this.deps.registerExpenseUseCase.execute({
            amount,
            category,
            date,
            description,
          });
          return { exitCode: 0, output: this.deps.presenter.presentRegisterExpense(result) };
        }

        case "list-expenses": {
          const [month, category] = rest;
          if (!month) {
            throw new DomainError("Uso: list-expenses <YYYY-MM> [categoría]");
          }
          const result = await this.deps.listExpensesUseCase.execute({ month, category });
          return { exitCode: 0, output: this.deps.presenter.presentListExpenses(result) };
        }

        case "summary": {
          const [month] = rest;
          if (!month) {
            throw new DomainError("Uso: summary <YYYY-MM>");
          }
          const result = await this.deps.getMonthlySummaryUseCase.execute({ month });
          return { exitCode: 0, output: this.deps.presenter.presentMonthlySummary(result) };
        }

        case "help":
        case undefined: {
          return { exitCode: 0, output: this.getHelpText() };
        }

        default: {
          throw new DomainError(
            `Comando desconocido: "${command}". Use "help" para ver los comandos.`,
          );
        }
      }
    } catch (error) {
      const message =
        error instanceof DomainError
          ? error.message
          : error instanceof Error
            ? `Error inesperado: ${error.message}`
            : "Error inesperado en el sistema.";
      return { exitCode: 1, output: this.deps.presenter.presentError(message) };
    }
  }

  private getHelpText(): string {
    return [
      `Control de Gastos Personales - ${OWNER_NAME}`,
      `Categorías: ${EXPENSE_CATEGORIES.join(", ")}`,
      `Reglas: Monto máx. ${MAX_EXPENSE_AMOUNT_BS} Bs | Umbral de alerta ${ALERT_THRESHOLD_PERCENT}%`,
      "",
      "Comandos:",
      "  set-budget <categoría> <monto_bs> [--format=text|json]",
      "  add-expense <monto_bs> <categoría> <YYYY-MM-DD> <descripción> [--format=text|json]",
      "  list-expenses <YYYY-MM> [categoría] [--format=text|json]",
      "  summary <YYYY-MM> [--format=text|json]",
    ].join("\n");
  }
}
