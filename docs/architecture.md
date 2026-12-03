# Clean Architecture Layer Diagram

```mermaid
flowchart TB
    subgraph Infrastructure ["Frameworks & Infrastructure (src/infrastructure)"]
        CLI["cli.ts (Entrypoint)"]
        Container["container.ts (Composition Root)"]
    end

    subgraph Adapters ["Interface Adapters (src/adapters)"]
        Controller["CliController"]
        Presenter["ExpensePresenter (Text / JSON)"]
        InMemRepo["InMemory Repositories"]
        JsonRepo["JsonFile Repositories"]
    end

    subgraph Application ["Application Business Rules (src/application)"]
        UseCases["Use Cases (SetBudget, RegisterExpense, ListExpenses, GetMonthlySummary)"]
        DTOs["Input / Output DTOs"]
        Ports["Repository Interfaces (Ports)"]
    end

    subgraph Domain ["Enterprise Business Rules (src/domain)"]
        Entities["Expense & Budget Entities"]
        Rules["BusinessRules (72% threshold, 300 Bs max, 5 categories)"]
        Errors["DomainError"]
    end

    CLI --> Container
    Container --> Controller
    Container --> Presenter
    Container --> InMemRepo
    Container --> JsonRepo
    Container --> UseCases

    Controller --> UseCases
    Controller --> Presenter
    InMemRepo --> Ports
    JsonRepo --> Ports
    UseCases --> Ports
    UseCases --> DTOs
    UseCases --> Entities
    UseCases --> Rules
    Entities --> Rules
    Entities --> Errors
```
