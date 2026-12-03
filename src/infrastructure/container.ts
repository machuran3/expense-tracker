import { CliController } from "../adapters/controllers/CliController.js";
import { ExpensePresenter, OutputFormat } from "../adapters/presenters/ExpensePresenter.js";
import { InMemoryBudgetRepository } from "../adapters/repositories/InMemoryBudgetRepository.js";
import { InMemoryExpenseRepository } from "../adapters/repositories/InMemoryExpenseRepository.js";
import { JsonFileBudgetRepository } from "../adapters/repositories/JsonFileBudgetRepository.js";
import { JsonFileExpenseRepository } from "../adapters/repositories/JsonFileExpenseRepository.js";
import { JsonFileStore } from "../adapters/repositories/JsonFileStore.js";
import { BudgetRepository } from "../application/ports/BudgetRepository.js";
import { ExpenseRepository } from "../application/ports/ExpenseRepository.js";
import { GetMonthlySummaryUseCase } from "../application/use-cases/GetMonthlySummaryUseCase.js";
import { ListExpensesUseCase } from "../application/use-cases/ListExpensesUseCase.js";
import { RegisterExpenseUseCase } from "../application/use-cases/RegisterExpenseUseCase.js";
import { SetBudgetUseCase } from "../application/use-cases/SetBudgetUseCase.js";

export type StorageType = "memory" | "file";

export interface AppConfig {
  storageType: StorageType;
  dataFilePath: string;
  outputFormat: OutputFormat;
}

export function createContainer(config: AppConfig): { controller: CliController } {
  let budgetRepository: BudgetRepository;
  let expenseRepository: ExpenseRepository;

  if (config.storageType === "memory") {
    budgetRepository = new InMemoryBudgetRepository();
    expenseRepository = new InMemoryExpenseRepository();
  } else {
    const store = new JsonFileStore(config.dataFilePath);
    budgetRepository = new JsonFileBudgetRepository(store);
    expenseRepository = new JsonFileExpenseRepository(store);
  }

  const setBudgetUseCase = new SetBudgetUseCase(budgetRepository);
  const registerExpenseUseCase = new RegisterExpenseUseCase(expenseRepository, budgetRepository);
  const listExpensesUseCase = new ListExpensesUseCase(expenseRepository);
  const getMonthlySummaryUseCase = new GetMonthlySummaryUseCase(
    expenseRepository,
    budgetRepository,
  );

  const presenter = new ExpensePresenter(config.outputFormat);
  const controller = new CliController({
    setBudgetUseCase,
    registerExpenseUseCase,
    listExpensesUseCase,
    getMonthlySummaryUseCase,
    presenter,
  });

  return { controller };
}
