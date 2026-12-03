import { ALERT_THRESHOLD_PERCENT, OWNER_NAME } from "../../domain/BusinessRules.js";
import { Budget } from "../../domain/Budget.js";
import { SetBudgetInput, SetBudgetOutput } from "../dtos/ExpenseDtos.js";
import { BudgetRepository } from "../ports/BudgetRepository.js";

export class SetBudgetUseCase {
  constructor(private readonly budgetRepository: BudgetRepository) {}

  public async execute(input: SetBudgetInput): Promise<SetBudgetOutput> {
    const budget = Budget.create({
      category: input.category,
      monthlyLimit: input.monthlyLimit,
    });

    const existing = await this.budgetRepository.findByCategory(budget.category);
    await this.budgetRepository.save(budget);

    return {
      owner: OWNER_NAME,
      category: budget.category,
      monthlyLimit: budget.monthlyLimit,
      alertThresholdPercent: ALERT_THRESHOLD_PERCENT,
      updated: existing !== null,
    };
  }
}
