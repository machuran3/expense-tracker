import {
  EXPENSE_CATEGORIES,
  ExpenseCategory,
  MAX_EXPENSE_AMOUNT_BS,
  isValidCategory,
} from "./BusinessRules.js";
import { DomainError } from "./DomainError.js";

export interface ExpenseProps {
  id: string;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
  description: string;
  referenceDate?: string; // YYYY-MM-DD used to validate non-future date
}

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isValidCalendarDate(dateStr: string): boolean {
  if (!DATE_REGEX.test(dateStr)) {
    return false;
  }
  const [y, m, d] = dateStr.split("-").map(Number);
  const parsed = new Date(y, m - 1, d);
  return parsed.getFullYear() === y && parsed.getMonth() === m - 1 && parsed.getDate() === d;
}

export class Expense {
  public readonly id: string;
  public readonly amount: number;
  public readonly category: ExpenseCategory;
  public readonly date: string;
  public readonly description: string;

  private constructor(
    id: string,
    amount: number,
    category: ExpenseCategory,
    date: string,
    description: string,
  ) {
    this.id = id;
    this.amount = amount;
    this.category = category;
    this.date = date;
    this.description = description;
  }

  public static create(props: ExpenseProps): Expense {
    const trimmedId = props.id.trim();
    if (!trimmedId) {
      throw new DomainError("El identificador del gasto es obligatorio.");
    }

    if (!Number.isFinite(props.amount) || props.amount <= 0) {
      throw new DomainError("El monto del gasto debe ser mayor que 0 Bs.");
    }

    if (props.amount > MAX_EXPENSE_AMOUNT_BS) {
      throw new DomainError(
        `El monto del gasto (${props.amount} Bs) supera el máximo permitido de ${MAX_EXPENSE_AMOUNT_BS} Bs.`,
      );
    }

    if (!isValidCategory(props.category)) {
      throw new DomainError(
        `La categoría "${props.category}" no es válida. Categorías permitidas: ${EXPENSE_CATEGORIES.join(", ")}.`,
      );
    }

    if (!isValidCalendarDate(props.date)) {
      throw new DomainError(`La fecha "${props.date}" no es válida. Use el formato YYYY-MM-DD.`);
    }

    const today = props.referenceDate ?? formatLocalDate(new Date());
    if (props.date > today) {
      throw new DomainError(
        `La fecha del gasto (${props.date}) no puede ser futura respecto a hoy (${today}).`,
      );
    }

    const trimmedDescription = props.description.trim();
    if (!trimmedDescription) {
      throw new DomainError("La descripción del gasto no puede estar vacía.");
    }

    return new Expense(
      trimmedId,
      Math.round(props.amount * 100) / 100,
      props.category,
      props.date,
      trimmedDescription,
    );
  }

  public get month(): string {
    return this.date.slice(0, 7);
  }
}
