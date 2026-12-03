import { ExpenseCategory } from "../../domain/BusinessRules.js";
import { Budget } from "../../domain/Budget.js";
import { BudgetRepository } from "../../application/ports/BudgetRepository.js";
import { JsonFileStore } from "./JsonFileStore.js";

export class JsonFileBudgetRepository implements BudgetRepository {
  constructor(private readonly store: JsonFileStore) {}

  public async save(budget: Budget): Promise<void> {
    const data = await this.store.read();
    const index = data.budgets.findIndex((b) => b.category === budget.category);
    const record = { category: budget.category, monthlyLimit: budget.monthlyLimit };
    if (index >= 0) {
      data.budgets[index] = record;
    } else {
      data.budgets.push(record);
    }
    await this.store.write(data);
  }

  public async findByCategory(category: ExpenseCategory): Promise<Budget | null> {
    const data = await this.store.read();
    const found = data.budgets.find((b) => b.category === category);
    if (!found) {
      return null;
    }
    return Budget.create({ category: found.category, monthlyLimit: found.monthlyLimit });
  }

  public async findAll(): Promise<Budget[]> {
    const data = await this.store.read();
    return data.budgets.map((b) =>
      Budget.create({ category: b.category, monthlyLimit: b.monthlyLimit }),
    );
  }
}
