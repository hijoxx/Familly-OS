---
enforcement_level: STRICT
workflow_type: STATE_MACHINE
user_gates: [EXPECTATIONS_GATE, IMPLEMENT_GATE]
autonomous_phases: [RED_PHASE]
violation_handling: AUTO_CORRECT
inherits: tdd-workflow-engine
---

# Command: /tdd

**Unified TDD command with intelligent test type routing.**

## Usage

```
/tdd <requirement>
```

## Test Type Detection

AI analyzes the requirement and detects the appropriate test type automatically.

### Detection Algorithm (Priority Order)

#### 1. Explicit Prefix (Highest Priority)

Users can force a specific test type with prefixes:

| Prefix | Test Type | Example |
|--------|-----------|---------|
| `unit:` | Unit Test | `/tdd unit: calculate premium pricing` |
| `e2e:` | E2E Test | `/tdd e2e: rider books a ride` |
| `integration:` | Integration Test | `/tdd integration: repository persists to PostgreSQL` |

#### 2. E2E Indicators

Keywords that trigger E2E test detection:

```
api, endpoint, http, rest, route, via api, through api, expose,
status code, return 200, return 201, return 400, return 404,
request, response, json, controller
```

#### 3. Integration Indicators

Keywords that trigger integration test detection:

```
postgresql, postgres, database, sql, persist, testcontainers,
adapter implementation, repository implementation, efcore, entity framework,
external service, http client, rabbitmq, redis, real database
```

#### 4. Default: Unit Test

If no specific keywords detected, defaults to unit test (hexagon/core logic).

## Workflow: 3 Mandatory States

### STATE 1: EXPECTATIONS_GATE

**AI MUST:**
1. Analyze the requirement
2. Detect test type (announce detection with reasoning)
3. Present test-type-specific prompt
4. **STOP COMPLETELY** and wait for user input

#### Prompt for Unit Tests

```
Detected: UNIT TEST (core business logic)
Keywords: [none detected - defaulting to unit]

Describe technical expectations OR type 'implement' for standard patterns
```

#### Prompt for E2E Tests

```
Detected: E2E TEST (full HTTP stack)
Keywords: ["api", "endpoint"]

Choose test mode:
- `fake` -- In-memory adapters (fast, isolated) [DEFAULT]
- `database` -- Real database with testcontainers (realistic, slower)

Type mode OR describe technical expectations
```

#### Prompt for Integration Tests

```
Detected: INTEGRATION TEST (adapter validation)
Keywords: ["postgresql", "repository", "persist"]
Target adapter: [detected adapter name]
Infrastructure: [PostgreSQL/Redis/RabbitMQ/HTTP service]

Describe technical expectations OR type 'implement' for standard patterns
```

### STATE 2: RED_PHASE (Autonomous)

**AI executes WITHOUT interruption, following test-type-specific patterns.**

#### For Unit Tests
Apply: `tdd-core-patterns`
1. Write test using wishful thinking through use case
2. Use simple types (string IDs, basic values)
3. Run `dotnet test` -> expect class/method not found errors
4. Create minimal scaffold (stub classes/methods)
5. Run `dotnet test` -> verify behavioral failure
6. Report: "RED phase complete. Type 'implement' or describe refinements"
7. **STOP COMPLETELY**

#### For E2E Tests
Apply: `tdd-e2e-patterns`
1. Write test using WebApplicationFactory (HTTP calls only)
2. NO domain imports in test file
3. Run `dotnet test` -> expect 404/route errors
4. Create minimal scaffold (controller + empty action)
5. Run `dotnet test` -> verify behavioral failure (wrong response)
6. Report: "RED phase complete. Type 'implement' or describe refinements"
7. **STOP COMPLETELY**

#### For Integration Tests
Apply: `tdd-integration-patterns`
1. Write test for adapter interface compliance
2. Use Testcontainers fixtures (PostgreSQL, etc.)
3. Run `dotnet test` -> expect failures
4. Create minimal adapter scaffold
5. Run `dotnet test` -> verify behavioral failure
6. Report: "RED phase complete. Type 'implement' or describe refinements"
7. **STOP COMPLETELY**

### STATE 3: GREEN_PHASE

**After user types "implement":**

#### For Unit Tests
1. Implement clean solution with proper DDD patterns
2. Transform simple types -> domain objects (Value Objects, Entities)
3. Add repositories/events as needed (only if test demands)
4. Verify test passes with `dotnet test`
5. Complete

#### For E2E Tests
1. Implement endpoint with proper Clean Architecture layers
2. Wire adapters (fake or real based on mode)
3. Implement use case orchestration
4. Add domain logic as needed
5. Verify test passes via HTTP
6. Complete

#### For Integration Tests
1. Implement adapter with real infrastructure logic
2. Handle ORM mapping (EF Core entities)
3. Implement interface methods correctly
4. Verify test passes with testcontainers
5. Complete

## Auto-Applied Skills

### Always Applied

| Skill | Purpose |
|-------|---------|
| `tdd-workflow-engine` | State machine, enforcement rules, violations |
| `tdd-cycle` | RED -> GREEN + CLEAN CODE mechanics |
| `tdd-testing-patterns` | Test doubles, fixtures, assertions |

### Conditionally Applied

| Test Type | Additional Skills |
|-----------|-------------------|
| Unit | `tdd-core-patterns` |
| E2E | `tdd-e2e-patterns` |
| Integration | `tdd-integration-patterns` |

## Enforcement Rules

**RULE 1:** AI cannot proceed past EXPECTATIONS_GATE without user input
**RULE 2:** RED_PHASE executes autonomously - no stopping for permission
**RULE 3:** AI cannot implement without explicit "implement" command
**RULE 4:** Test must fail behaviorally (not class/method not found failure)
**RULE 5:** Test type patterns must be followed (E2E = HTTP only, etc.)
