import {
  ALERT_THRESHOLD_PERCENT,
  EXPENSE_CATEGORIES,
  MAX_EXPENSE_AMOUNT_BS,
  OWNER_NAME,
  evaluateBudgetStatus,
} from "../../domain/BusinessRules.js";
import { DomainError } from "../../domain/DomainError.js";
import {
  CategorySummaryItem,
  MonthlySummaryInput,
  MonthlySummaryOutput,
} from "../dtos/ExpenseDtos.js";
import { BudgetRepository } from "../ports/BudgetRepository.js";
import { ExpenseRepository } from "../ports/ExpenseRepository.js";

const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

export class GetMonthlySummaryUseCase {
  constructor(
    private readonly expenseRepository: ExpenseRepository,
    private readonly budgetRepository: BudgetRepository,
  ) {}

  public async execute(input: MonthlySummaryInput): Promise<MonthlySummaryOutput> {
    if (!MONTH_REGEX.test(input.month)) {
      throw new DomainError(`El mes "${input.month}" no es válido. Use el formato YYYY-MM.`);
    }

    const [expenses, budgets] = await Promise.all([
      this.expenseRepository.findByMonth(input.month),
      this.budgetRepository.findAll(),
    ]);

    const budgetMap = new Map(budgets.map((b) => [b.category, b.monthlyLimit]));

    const categories: CategorySummaryItem[] = EXPENSE_CATEGORIES.map((category) => {
      const totalSpent =
        Math.round(
          expenses.filter((e) => e.category === category).reduce((sum, e) => sum + e.amount, 0) *
            100,
        ) / 100;
      const budget = budgetMap.get(category) ?? null;
      const remaining = budget !== null ? Math.round((budget - totalSpent) * 100) / 100 : null;
      const status = evaluateBudgetStatus(totalSpent, budget);

      return {
        category,
        totalSpent,
        budget,
        remaining,
        status,
      };
    });

    const totalSpentAllCategories =
      Math.round(categories.reduce((sum, item) => sum + item.totalSpent, 0) * 100) / 100;

    return {
      owner: OWNER_NAME,
      month: input.month,
      alertThresholdPercent: ALERT_THRESHOLD_PERCENT,
      maxExpenseAmountBs: MAX_EXPENSE_AMOUNT_BS,
      totalSpentAllCategories,
      categories,
    };
  }
}
