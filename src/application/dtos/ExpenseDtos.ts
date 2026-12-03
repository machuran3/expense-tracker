import { BudgetStatus, ExpenseAlert, ExpenseCategory } from "../../domain/BusinessRules.js";

export interface SetBudgetInput {
  category: string;
  monthlyLimit: number;
}

export interface SetBudgetOutput {
  owner: string;
  category: ExpenseCategory;
  monthlyLimit: number;
  alertThresholdPercent: number;
  updated: boolean;
}

export interface RegisterExpenseInput {
  amount: number;
  category: string;
  date: string;
  description: string;
  referenceDate?: string;
}

export interface RegisterExpenseOutput {
  owner: string;
  expense: {
    id: string;
    amount: number;
    category: ExpenseCategory;
    date: string;
    description: string;
  };
  monthlyCategoryTotal: number;
  monthlyBudget: number | null;
  alertThresholdPercent: number;
  alert: ExpenseAlert;
}

export interface ListExpensesInput {
  month: string; // YYYY-MM
  category?: string;
}

export interface ExpenseItemDto {
  id: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  description: string;
}

export interface ListExpensesOutput {
  owner: string;
  month: string;
  categoryFilter: ExpenseCategory | null;
  totalAmount: number;
  count: number;
  expenses: ExpenseItemDto[];
}

export interface MonthlySummaryInput {
  month: string; // YYYY-MM
}

export interface CategorySummaryItem {
  category: ExpenseCategory;
  totalSpent: number;
  budget: number | null;
  remaining: number | null;
  status: BudgetStatus;
}

export interface MonthlySummaryOutput {
  owner: string;
  month: string;
  alertThresholdPercent: number;
  maxExpenseAmountBs: number;
  totalSpentAllCategories: number;
  categories: CategorySummaryItem[];
}
