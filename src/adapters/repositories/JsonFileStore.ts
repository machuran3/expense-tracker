import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

export interface StoredBudgetRecord {
  category: string;
  monthlyLimit: number;
}

export interface StoredExpenseRecord {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string;
}

export interface PersistedData {
  budgets: StoredBudgetRecord[];
  expenses: StoredExpenseRecord[];
}

const EMPTY_DATA: PersistedData = {
  budgets: [],
  expenses: [],
};

export class JsonFileStore {
  constructor(private readonly filePath: string) {}

  public async read(): Promise<PersistedData> {
    try {
      const raw = await readFile(this.filePath, "utf-8");
      const parsed = JSON.parse(raw) as Partial<PersistedData>;
      return {
        budgets: Array.isArray(parsed.budgets) ? parsed.budgets : [],
        expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
      };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return { budgets: [...EMPTY_DATA.budgets], expenses: [...EMPTY_DATA.expenses] };
      }
      throw error;
    }
  }

  public async write(data: PersistedData): Promise<void> {
    await mkdir(dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(data, null, 2), "utf-8");
  }
}
