import {
  EXPENSE_CATEGORIES,
  ExpenseCategory,
  OWNER_NAME,
  isValidCategory,
} from "../../domain/BusinessRules.js";
import { DomainError } from "../../domain/DomainError.js";
import { ListExpensesInput, ListExpensesOutput } from "../dtos/ExpenseDtos.js";
import { ExpenseRepository } from "../ports/ExpenseRepository.js";

const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

export class ListExpensesUseCase {
  constructor(private readonly expenseRepository: ExpenseRepository) {}

  public async execute(input: ListExpensesInput): Promise<ListExpensesOutput> {
    if (!MONTH_REGEX.test(input.month)) {
      throw new DomainError(`El mes "${input.month}" no es válido. Use el formato YYYY-MM.`);
    }

    let categoryFilter: ExpenseCategory | undefined;
    if (input.category !== undefined) {
      if (!isValidCategory(input.category)) {
        throw new DomainError(
          `La categoría "${input.category}" no es válida. Categorías permitidas: ${EXPENSE_CATEGORIES.join(", ")}.`,
        );
      }
      categoryFilter = input.category;
    }

    const expenses = await this.expenseRepository.findByMonth(input.month, categoryFilter);
    const totalAmount = Math.round(expenses.reduce((sum, e) => sum + e.amount, 0) * 100) / 100;

    return {
      owner: OWNER_NAME,
      month: input.month,
      categoryFilter: categoryFilter ?? null,
      totalAmount,
      count: expenses.length,
      expenses: expenses.map((e) => ({
        id: e.id,
        amount: e.amount,
        category: e.category,
        date: e.date,
        description: e.description,
      })),
    };
  }
}
