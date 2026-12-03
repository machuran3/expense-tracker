import { ExpenseCategory } from "../../domain/BusinessRules.js";
import { Expense } from "../../domain/Expense.js";

export interface ExpenseRepository {
  save(expense: Expense): Promise<void>;
  findByMonth(month: string, category?: ExpenseCategory): Promise<Expense[]>;
}
