---
name: tdd-core-patterns
description: Strategic testing philosophy for application core (hexagon) - sociable tests, outside-in TDD, and core testing decisions
---

# Skill: TDD Core Patterns

## Purpose

Strategic testing philosophy for implementing the application core (hexagon) using TDD with Martin Fowler's **sociable tests** approach. Defines **what to test** and **how to approach** unit testing through Application Services (Use Cases) using real domain collaborators and fake external dependencies.

**For implementation details** (test doubles, fixtures, assertions): see `tdd-testing-patterns`.

---

## Testing philosophy: outside-in + sociable + wishful thinking

**Outside-in TDD (our process):**
- Start from the primary port (use case) with business scenarios.
- Let domain models emerge from use case behavior needs.
- Begin with simple types, evolve to rich domain objects.
- Test business behavior first, implementation structure second.

**Sociable tests (our implementation style):**
- System Under Test works with real collaborators within the same layer.
- Use real domain objects (aggregates, entities, value objects) together.
- Fake only external dependencies (repositories, external services).
- Test business scenarios through natural object interactions.
- Higher confidence, easier maintenance, realistic behavior validation.

**What we avoid:**
- **Inside-out**: starting with domain objects before understanding behavior.
- **Solitary tests**: mocking domain objects and value objects.
- **Implementation-first**: designing aggregates before testing use cases.
- **Creating before testing**: writing production code before test.

**Decision rule:** Wishful thinking first, outside-in process, sociable within the core hexagon, isolated from infrastructure.

---

## Core principles

**Unit tests for core (< 10 ms per test):**
- Test domain logic and use case orchestration.
- Use real domain objects (aggregates, entities, value objects).
- Custom fake implementations for secondary ports.
- No mocking frameworks — hand-written test doubles only.
- Focus on business behavior, not implementation details.
- **NEVER add defensive code** (null checks, parameter validations) unless driven by failing test.
- **NEVER generate setters/getters** unless absolutely required by failing test.

### GREEN-phase over-implementation prevention

**Only implement what makes the failing test pass.**
- Ignore design document features not tested.
- If design mentions X but test doesn't assert X, DON'T implement X.
- Ask: "Does this line make the test pass?" before adding code.
- Stop immediately when test passes.

See `references/over-implementation-prevention.md` for enum and domain-event examples.

---

## Test categories for core

### Primary target: Application Services (Use Cases)

- **Location**: `*/UnitTest/UseCases/` or `*.UnitTests/UseCases/`.
- **Target**: Application Services that orchestrate business scenarios.
- **Strategy**: Test through business use cases using real domain collaborators.
- **Why**: Validates complete business scenarios, maintains behavioral focus, reduces test maintenance.

Worked example in `references/use-case-test-example.md`.

### Secondary target: Domain Services (when justified)

- **Location**: `*/UnitTest/Domain/Services/`.
- **Target**: Domain Services with complex isolated logic.
- **When to test directly**:
  - Complex calculations or algorithms.
  - Cross-aggregate business rules.
  - Logic that benefits from isolated specification.
- **Strategy**: Test with real value objects and domain primitives.

### What we DON'T test directly: aggregates / entities / value objects

Their behavior is validated through Use Case tests.

**Rationale:**
- Aggregates tested through business scenarios, not in isolation.
- Value object behavior emerges through use case execution.
- Entity invariants verified through realistic business flows.
- Reduces over-specification and brittle tests.

---

## Test organization

```
Tests/
├── Unit/
│   ├── UseCases/           # PRIMARY: Application service tests (business scenarios)
│   └── Domain/
│       └── Services/       # SECONDARY: Domain services with complex isolated logic
│                          # NO direct aggregate/entity/value object tests
├── Integration/           # Real infrastructure tests (see tdd-integration-patterns)
└── E2E/                  # End-to-end tests (see tdd-e2e-patterns)
```

Performance: target < 10 ms per test, < 1 second total core suite, no I/O.

---

## Quick checklist for sociable core tests

Before writing a core test:

- [ ] **Primary target**: testing through Use Cases (Application Services).
- [ ] Test name describes business scenario (`Should_[BusinessOutcome]_When_[BusinessCondition]`).
- [ ] Uses **real domain objects** working together (sociable approach).
- [ ] Uses **fake implementations** only for secondary ports.
- [ ] Tests complete **business scenarios**, not isolated object behavior.
- [ ] Runs in < 10 ms (unit-test speed with in-memory fakes).
- [ ] **No mocking of domain objects** (aggregates, entities, value objects).
- [ ] Follows Given-When-Then structure (blank lines, not `// Given` comments).
- [ ] **Domain behavior emerges** through use case execution, not direct testing.
- [ ] Only test Domain Services directly when complex isolated logic justified.
- [ ] **MANDATORY: assert on domain object snapshots, not domain objects directly.**
- [ ] **Domain state verification MUST use `ToSnapshot()`** for complete business state checking.
- [ ] **Repository fakes MUST use snapshot pattern** for retrieval (store domain objects, return `FromSnapshot` copies).
- [ ] **All retrieval methods MUST return new instances** via `ToSnapshot()` then `FromSnapshot()`.
- [ ] Test includes verification that explicit `SaveAsync()` is required for persistence.
- [ ] **NEVER add defensive code** (null checks, parameter validations) unless required by failing test.
- [ ] **NEVER generate setters/getters** unless absolutely required by failing test.

---

## Deeper references (read on demand)

| Need | File |
|---|---|
| GREEN-phase over-implementation traps (enum, domain events) | `references/over-implementation-prevention.md` |
| Worked example: BookRideUseCase tests (sociable through use case) | `references/use-case-test-example.md` |
| When direct testing of domain services / cross-aggregate rules is justified | `references/when-direct-testing.md` |
| Event accumulation testing patterns | `references/event-testing.md` |
| Anti-patterns (solitary tests, mocking domain, real infrastructure in unit) | `references/anti-patterns.md` |
| DDD pattern integration (aggregates, events, transactions) | `references/ddd-integration.md` |

---

## Related skills

- **`tdd-testing-patterns`** — implementation: test doubles, fixtures, assertions, wishful thinking.
- **`tdd-cycle`** — process: TDD workflow and Red-Green cycle.
- **`tdd-workflow-engine`** — state machine and enforcement rules.
