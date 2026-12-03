import { ExpenseCategory } from "../../domain/BusinessRules.js";
import { Budget } from "../../domain/Budget.js";

export interface BudgetRepository {
  save(budget: Budget): Promise<void>;
  findByCategory(category: ExpenseCategory): Promise<Budget | null>;
  findAll(): Promise<Budget[]>;
}
