import {
  ALERT_THRESHOLD_PERCENT,
  OWNER_NAME,
  evaluateExpenseAlert,
} from "../../domain/BusinessRules.js";
import { Expense } from "../../domain/Expense.js";
import { RegisterExpenseInput, RegisterExpenseOutput } from "../dtos/ExpenseDtos.js";
import { BudgetRepository } from "../ports/BudgetRepository.js";
import { ExpenseRepository } from "../ports/ExpenseRepository.js";

export type IdGenerator = () => string;

function defaultIdGenerator(): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `exp-${ts}-${rand}`;
}

export class RegisterExpenseUseCase {
  constructor(
    private readonly expenseRepository: ExpenseRepository,
    private readonly budgetRepository: BudgetRepository,
    private readonly idGenerator: IdGenerator = defaultIdGenerator,
  ) {}

  public async execute(input: RegisterExpenseInput): Promise<RegisterExpenseOutput> {
    const expense = Expense.create({
      id: this.idGenerator(),
      amount: input.amount,
      category: input.category,
      date: input.date,
      description: input.description,
      referenceDate: input.referenceDate,
    });

    await this.expenseRepository.save(expense);

    const monthExpenses = await this.expenseRepository.findByMonth(expense.month, expense.category);
    const monthlyCategoryTotal =
      Math.round(monthExpenses.reduce((sum, item) => sum + item.amount, 0) * 100) / 100;

    const budget = await this.budgetRepository.findByCategory(expense.category);
    const monthlyBudget = budget ? budget.monthlyLimit : null;
    const alert = evaluateExpenseAlert(monthlyCategoryTotal, monthlyBudget);

    return {
      owner: OWNER_NAME,
      expense: {
        id: expense.id,
        amount: expense.amount,
        category: expense.category,
        date: expense.date,
        description: expense.description,
      },
      monthlyCategoryTotal,
      monthlyBudget,
      alertThresholdPercent: ALERT_THRESHOLD_PERCENT,
      alert,
    };
  }
}
