# Personal Expense Tracker (Clean Architecture)

A personal expense tracking and monthly category budget monitoring CLI application built with **Clean Architecture** in TypeScript.

- **Author:** Mauricio David Aguilar Rios
- **ID (Carnet):** `8577622` (`D1 = 2`, `D2 = 2`)
- **Personalized Business Rules:**
  - Alert threshold: `70 + D1 = 72%` of the monthly category budget (`CERCA DEL LÍMITE`)
  - Maximum amount per expense: `(D2 + 1) × 100 = 300 Bs`
  - Categories: `Alimentación`, `Transporte`, `Vivienda`, `Educación`, `Entretenimiento`

## Required Tool Versions

- **Node.js:** `v22.23.1` (or `>= 22.0.0`)
- **npm:** `10.9.8`
- **Git:** `2.47.3`
- **TypeScript:** `6.0.3`
- **Vitest:** `5.1.2`
- **ESLint:** `10.16.0`
- **Prettier:** `3.10.1`
- **dependency-cruiser:** `18.9.0`

## Installation & Setup

1. Clone the repository and enter the project directory:

   ```bash
   git clone https://github.com/machuran3/expense-tracker.git
   cd expense-tracker
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. (Optional) Configure environment variables by copying `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

## Configuration

| Variable        | Default                       | Description                                           |
| --------------- | ----------------------------- | ----------------------------------------------------- |
| `STORAGE_TYPE`  | `file`                        | Storage backend: `file` (persistent JSON) or `memory` |
| `DATA_FILE`     | `./data/expense-tracker.json` | File path for persistent storage                      |
| `OUTPUT_FORMAT` | `text`                        | Output format: `text` or `json`                       |

You can also override storage and output format per command using `--storage=memory|file` and `--format=text|json`.

## Usage Commands

Run directly in development mode with `tsx` or build and run with `node`:

```bash
# Build TypeScript
npm run build

# 1. Define or update a monthly category budget
npm run dev -- set-budget Alimentación 400

# 2. Register an expense
npm run dev -- add-expense 150 Alimentación 2026-12-01 "Almuerzo y mercado"

# 3. List expenses for a month (optional category filter)
npm run dev -- list-expenses 2026-12
npm run dev -- list-expenses 2026-12 Alimentación

# 4. Get monthly summary (with JSON output)
npm run dev -- summary 2026-12 --format=json
```

## Quality, Testing & Dependency Verification

```bash
# Run all automated tests (19 tests)
npm test

# Check code formatting (Prettier)
npm run format:check

# Run linter (ESLint)
npm run lint

# Verify Clean Architecture dependency rule (dependency-cruiser)
npm run dep-check
```

## Project Structure

```text
expense-tracker/
├── .github/workflows/ci.yml       # GitHub Actions CI pipeline
├── docs/architecture.md           # Layer diagram
├── src/
│   ├── domain/                    # Entities, DomainError, and BusinessRules
│   ├── application/               # Use cases, DTOs, and repository interfaces (ports)
│   ├── adapters/                  # InMemory & JsonFile repositories, Presenter, CliController
│   └── infrastructure/            # Composition root (container.ts) and CLI entrypoint (cli.ts)
├── tests/
│   ├── domain/                    # Entity & business rule unit tests
│   ├── application/               # Use case unit tests (InMemory repositories)
│   └── integration/               # Persistent repository & presenter integration tests
├── .dependency-cruiser.cjs
├── .env.example
├── .gitignore
├── .prettierrc
├── eslint.config.js
├── package.json
└── tsconfig.json
```

## Clean Architecture Layers

1. **Domain (`src/domain`):** `Expense`, `Budget`, `DomainError`, and `BusinessRules`. Zero external imports.
2. **Application (`src/application`):** `SetBudgetUseCase`, `RegisterExpenseUseCase`, `ListExpensesUseCase`, `GetMonthlySummaryUseCase`, DTOs, and repository interfaces. Depends only on `src/domain`.
3. **Interface Adapters (`src/adapters`):** `InMemory*Repository`, `JsonFile*Repository`, `ExpensePresenter` (`text` / `json`), and `CliController`.
4. **Frameworks & Infrastructure (`src/infrastructure`):** `container.ts` (single composition root) and `cli.ts` (Node.js CLI entrypoint).

See [docs/architecture.md](docs/architecture.md) for the layer diagram.

## References

- Robert C. Martin, _Clean Architecture: A Craftsman's Guide to Software Structure and Design_ (2017).
- TypeScript Documentation: https://www.typescriptlang.org/docs/
- Vitest Documentation: https://vitest.dev/
- dependency-cruiser Documentation: https://github.com/sverweij/dependency-cruiser
