import { ExpenseCategory } from "../../domain/BusinessRules.js";
import { Budget } from "../../domain/Budget.js";
import { BudgetRepository } from "../../application/ports/BudgetRepository.js";

export class InMemoryBudgetRepository implements BudgetRepository {
  private readonly budgets = new Map<ExpenseCategory, Budget>();

  public async save(budget: Budget): Promise<void> {
    this.budgets.set(budget.category, budget);
  }

  public async findByCategory(category: ExpenseCategory): Promise<Budget | null> {
    return this.budgets.get(category) ?? null;
  }

  public async findAll(): Promise<Budget[]> {
    return Array.from(this.budgets.values());
  }
}
