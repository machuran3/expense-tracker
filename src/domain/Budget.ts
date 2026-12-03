import { EXPENSE_CATEGORIES, ExpenseCategory, isValidCategory } from "./BusinessRules.js";
import { DomainError } from "./DomainError.js";

export interface BudgetProps {
  category: string;
  monthlyLimit: number;
}

export class Budget {
  public readonly category: ExpenseCategory;
  public readonly monthlyLimit: number;

  private constructor(category: ExpenseCategory, monthlyLimit: number) {
    this.category = category;
    this.monthlyLimit = monthlyLimit;
  }

  public static create(props: BudgetProps): Budget {
    if (!isValidCategory(props.category)) {
      throw new DomainError(
        `La categoría "${props.category}" no es válida. Categorías permitidas: ${EXPENSE_CATEGORIES.join(", ")}.`,
      );
    }

    if (!Number.isFinite(props.monthlyLimit) || props.monthlyLimit <= 0) {
      throw new DomainError("El presupuesto mensual debe ser mayor que 0 Bs.");
    }

    return new Budget(props.category, Math.round(props.monthlyLimit * 100) / 100);
  }
}
