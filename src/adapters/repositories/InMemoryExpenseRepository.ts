import { ExpenseCategory } from "../../domain/BusinessRules.js";
import { Expense } from "../../domain/Expense.js";
import { ExpenseRepository } from "../../application/ports/ExpenseRepository.js";

export class InMemoryExpenseRepository implements ExpenseRepository {
  private readonly expenses: Expense[] = [];

  public async save(expense: Expense): Promise<void> {
    this.expenses.push(expense);
  }

  public async findByMonth(month: string, category?: ExpenseCategory): Promise<Expense[]> {
    return this.expenses.filter((expense) => {
      const matchesMonth = expense.month === month;
      const matchesCategory = category ? expense.category === category : true;
      return matchesMonth && matchesCategory;
    });
  }
}
