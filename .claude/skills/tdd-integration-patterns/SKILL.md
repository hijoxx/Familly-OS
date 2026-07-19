---
name: tdd-integration-patterns
description: Integration testing patterns for secondary adapters with testcontainers and real infrastructure
---

# Skill: TDD Integration Patterns

## Purpose

Patterns for integration tests that validate **secondary adapter implementations** against real infrastructure. Integration tests verify that adapters correctly implement their interfaces (ports) using actual databases, message queues, and external services.

**Key insight:** Integration tests validate the **adapter layer**, not business logic. Business logic is tested through unit tests in the hexagon (see `tdd-core-patterns`).

---

## When to use integration tests

### Primary targets

| Adapter Type | Examples | Test Focus |
|---|---|---|
| Repository Adapters | `EfCoreRideRepository` | CRUD operations, queries, transactions |
| External Service Adapters | `HttpTripScanner`, `HttpPaymentGateway` | API integration, error handling, retries |
| Message Queue Adapters | `RabbitMqEventPublisher` | Message serialization, delivery |
| Cache Adapters | `RedisRideCache` | Cache operations, TTL, serialization |

### NOT for integration tests

- **Business logic** → unit tests with fakes (see `tdd-core-patterns`).
- **Domain invariants** → unit tests through use cases.
- **API contracts** → E2E tests (see `tdd-e2e-patterns`).
- **Cross-aggregate business rules** → unit tests.

---

## Key testing principles

1. **Test interface compliance** — verify all interface methods work correctly.
2. **Use real domain objects** — sociable within domain, real infrastructure.
3. **Verify snapshot roundtrip** — `SaveAsync()` → `GetByIdAsync()` → compare snapshots.
4. **Test edge cases** — not found, concurrent access, large datasets.
5. **Isolate per test** — use transaction rollback or fresh containers.

---

## Testcontainers setup (basic)

```csharp
using Testcontainers.PostgreSql;

public abstract class DatabaseTestBase : IAsyncLifetime
{
    private PostgreSqlContainer _container = null!;
    protected AppDbContext DbContext { get; private set; } = null!;

    public async Task InitializeAsync()
    {
        _container = new PostgreSqlBuilder()
            .WithImage("postgres:16")
            .WithDatabase("test_db")
            .WithUsername("test")
            .WithPassword("test")
            .Build();

        await _container.StartAsync();

        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseNpgsql(_container.GetConnectionString())
            .Options;

        DbContext = new AppDbContext(options);
        await DbContext.Database.EnsureCreatedAsync();
    }

    public async Task DisposeAsync()
    {
        await DbContext.DisposeAsync();
        await _container.DisposeAsync();
    }
}
```

Multi-infra setups (Redis, RabbitMQ) in `references/testcontainers-setup.md`.

---

## Container lifecycle strategy

| Scope | When to use | Example |
|---|---|---|
| `class` | Container startup (expensive) | PostgreSQL, Redis containers |
| `method` | Test isolation | Fresh DbContext per test |
| `transaction` | Data isolation | Rollback after each test |

---

## Test organization

```
Tests/
  Integration/
    DatabaseTestBase.cs                  # Shared container and DB fixtures
    Repositories/
      EfCoreRideRepositoryTests.cs
      EfCoreRiderRepositoryTests.cs
    ExternalServices/
      HttpTripScannerTests.cs
      HttpPaymentGatewayTests.cs
    Messaging/
      RabbitMqEventPublisherTests.cs
```

---

## Performance guidelines

| Metric | Target | Strategy |
|---|---|---|
| Per-test time | < 100 ms | Transaction rollback, no data cleanup |
| Container startup | ~5 s once | Class-scoped containers |
| Total suite | < 30 s | Parallel with xUnit |

**Optimization techniques:**
1. **Class-scoped containers** — start expensive containers once per test class.
2. **Transaction rollback** — use database transactions, rollback after each test.
3. **Parallel execution** — xUnit parallel test execution.
4. **Lazy test data** — create only necessary data per test.

---

## Deeper references (read on demand)

| Need | File |
|---|---|
| Testcontainers setup details (Postgres + Redis + RabbitMQ together) | `references/testcontainers-setup.md` |
| Repository adapter testing (interface compliance, snapshot roundtrip) | `references/repository-adapter-tests.md` |
| External service adapter testing with WireMock (success, errors, retries) | `references/external-service-adapter-tests.md` |
| Message queue adapter testing (RabbitMQ publish + receive) | `references/message-queue-adapter-tests.md` |
| Anti-patterns (business logic in integration, fakes in integration, shared state) | `references/anti-patterns.md` |
| RED phase + scaffold for integration tests | `references/red-phase-and-scaffold.md` |

---

## Related skills

- `tdd-workflow-engine` — state machine and enforcement rules.
- `tdd-cycle` — RED → GREEN + CLEAN CODE mechanics.
- `tdd-testing-patterns` — test doubles, fixtures, assertions.
- `tdd-core-patterns` — unit testing for hexagon (use fakes there).
- `tdd-e2e-patterns` — E2E testing through HTTP boundary.
