import { ExpenseCategory } from "../../domain/BusinessRules.js";
import { Expense } from "../../domain/Expense.js";
import { ExpenseRepository } from "../../application/ports/ExpenseRepository.js";
import { JsonFileStore } from "./JsonFileStore.js";

export class JsonFileExpenseRepository implements ExpenseRepository {
  constructor(private readonly store: JsonFileStore) {}

  public async save(expense: Expense): Promise<void> {
    const data = await this.store.read();
    data.expenses.push({
      id: expense.id,
      amount: expense.amount,
      category: expense.category,
      date: expense.date,
      description: expense.description,
    });
    await this.store.write(data);
  }

  public async findByMonth(month: string, category?: ExpenseCategory): Promise<Expense[]> {
    const data = await this.store.read();
    return data.expenses
      .filter((record) => {
        const matchesMonth = record.date.slice(0, 7) === month;
        const matchesCategory = category ? record.category === category : true;
        return matchesMonth && matchesCategory;
      })
      .map((record) =>
        Expense.create({
          id: record.id,
          amount: record.amount,
          category: record.category,
          date: record.date,
          description: record.description,
          referenceDate: record.date,
        }),
      );
  }
}
