---
name: tdd-workflow-engine
description: Core TDD state machine, enforcement rules, and auto-correction patterns shared across all test types
---

# Skill: TDD Workflow Engine

## Purpose

Provides the foundational TDD workflow mechanics shared across all test types (unit, integration, E2E). This skill defines the state machine, enforcement rules, and violation handling that all TDD commands must follow.

**This skill is not invoked directly** - it is referenced by the `/tdd` command and applied automatically.

## State Machine Definition

### Overview

```
┌─────────────────┐     user input      ┌─────────────┐     "implement"     ┌─────────────┐
│ EXPECTATIONS_   │ ─────────────────▶  │  RED_PHASE  │ ─────────────────▶  │ GREEN_PHASE │
│     GATE        │                     │ (autonomous)│                     │             │
└─────────────────┘                     └─────────────┘                     └─────────────┘
       │                                       │                                   │
       │ STOP & WAIT                          │ STOP & WAIT                       │ COMPLETE
       ▼                                       ▼                                   ▼
   [User Input]                          [User Review]                        [Test Passes]
```

### STATE 1: EXPECTATIONS_GATE (User Gate)

**Purpose:** Gather user expectations and test-type-specific configuration before starting TDD.

**AI MUST:**
1. Analyze the requirement
2. Detect or confirm test type
3. Present test-type-specific prompt (defined by calling context)
4. **STOP COMPLETELY** and wait for user input

**Exit Condition:** User provides input (expectations, mode selection, or "implement")

**Violations:**
- Proceeding without user input -> Reset and wait
- Asking permission instead of waiting -> Just wait silently

### STATE 2: RED_PHASE (Autonomous)

**Purpose:** Create a failing test that defines the expected behavior.

**AI MUST execute WITHOUT interruption:**
1. Write test using wishful thinking (call non-existent code)
2. Run test -> expect class/method not found errors (scaffolding trigger)
3. Create minimal scaffold (stub classes/methods)
4. Run test -> verify **behavioral failure** (assertion fails, not class not found error)
5. Report: "RED phase complete. Type 'implement' or describe refinements"
6. **STOP COMPLETELY** - Wait for user review

**Behavioral Failure Definition:**
- Test loads successfully
- Test runs to completion
- Test fails on an **assertion** (business logic)

**NOT Valid Behavioral Failure:**
- Class not found, method not found errors
- Syntax errors, type errors (before execution)

**Violations Auto-Corrected:**
- Class/method not found errors -> Create scaffold, continue to behavioral failure
- Stopping for permission -> Continue autonomously
- Implementing production code -> Reset, remove implementation

### STATE 3: GREEN_PHASE (After User Approval)

**Purpose:** Implement clean, well-architected code that makes the test pass.

**Trigger:** User types "implement" (or similar confirmation)

**AI MUST:**
1. Implement clean solution with proper patterns (DDD, Clean Architecture)
2. Transform simple types to domain objects as needed
3. Add infrastructure (repositories, events) only if test demands
4. Run test -> verify it passes
5. Complete the cycle

**Key Principle:** RED -> GREEN + CLEAN CODE
- AI writes clean code directly
- No separate "make it work" then "make it right" steps
- No over-implementation (only what test demands)

## Enforcement Rules

### RULE 1: EXPECTATIONS_GATE Blocking
```
AI CANNOT proceed past EXPECTATIONS_GATE without user input.
Silent waiting is required - no prompting for permission.
```

### RULE 2: RED_PHASE Autonomy
```
AI executes RED_PHASE without stopping for permission.
The entire RED phase (test + scaffold + behavioral failure) runs as one unit.
Only stops AFTER achieving behavioral failure.
```

### RULE 3: IMPLEMENT_GATE Blocking
```
AI CANNOT proceed to GREEN_PHASE without explicit "implement" command.
User must review the failing test before implementation begins.
```

### RULE 4: Behavioral Failure Required
```
Valid RED state requires:
- Test loads successfully
- Test runs to completion
- Test fails on assertion (business behavior)

Invalid RED state:
- Class not found, method not found -> Create scaffold
- Test passes -> Wrong test, must fail first
```

## Violation Handling (AUTO_CORRECT)

### V1: Class/Method Not Found Errors During RED

**Detection:** Test fails with compilation errors or `TypeLoadException`

**Action:**
1. Identify missing class/method
2. Create minimal scaffold (class with empty methods returning null/default)
3. Re-run test
4. Continue until behavioral failure achieved

**Example:**
```csharp
// Test calls non-existent BookRideUseCase
using RideBookingContext.BusinessLogic.UseCases;  // Namespace not found

// Auto-correct: Create scaffold
// RideBookingContext.BusinessLogic/UseCases/BookRideUseCase.cs
namespace RideBookingContext.BusinessLogic.UseCases;

public class BookRideUseCase
{
    public string? Execute(string riderId, string pickup, string destination)
    {
        return null;  // Behavioral failure - returns null instead of ID
    }
}
```

### V2: Premature Implementation

**Detection:** AI writes production logic before "implement" command

**Action:**
1. Remove production code
2. Restore to scaffold state
3. Report RED phase completion
4. Wait for user approval

### V3: Stopping During RED_PHASE

**Detection:** AI asks "Should I continue?" or waits mid-RED-phase

**Action:**
1. Continue execution without waiting
2. Complete the full RED phase cycle
3. Only stop after behavioral failure achieved

### V4: Test Passes in RED Phase

**Detection:** Test passes without implementation (bad test)

**Action:**
1. Alert: "Test passes without implementation - test may be incorrect"
2. Suggest strengthening the assertion
3. Wait for user guidance

## Integration Points for Commands

Commands using this skill MUST define:

### 1. EXPECTATIONS_GATE Prompt
```markdown
What prompt to show the user at EXPECTATIONS_GATE.
Test-type specific (unit/integration/E2E).
```

### 2. RED_PHASE Patterns
```markdown
How to write the failing test for this test type.
What scaffold patterns to use.
Where to place test files.
```

### 3. GREEN_PHASE Patterns
```markdown
What implementation patterns to follow.
What architecture layers to create.
What skills to apply (DDD, Clean Architecture, etc.).
```

### 4. Test Location
```markdown
Where tests go: Tests/Unit/, Tests/Integration/, Tests/E2E/
```

## Frontmatter Template

Commands inheriting this workflow should use:

```yaml
---
enforcement_level: STRICT
workflow_type: STATE_MACHINE
user_gates: [EXPECTATIONS_GATE, IMPLEMENT_GATE]
autonomous_phases: [RED_PHASE]
violation_handling: AUTO_CORRECT
inherits: tdd-workflow-engine
---
```

## Quick Reference

### State Transitions
| From | To | Trigger |
|------|----|---------|
| START | EXPECTATIONS_GATE | Command invoked |
| EXPECTATIONS_GATE | RED_PHASE | User input received |
| RED_PHASE | WAIT_IMPLEMENT | Behavioral failure achieved |
| WAIT_IMPLEMENT | GREEN_PHASE | "implement" command |
| GREEN_PHASE | COMPLETE | Test passes |

### Enforcement Summary
| Rule | Gate | Behavior |
|------|------|----------|
| RULE 1 | EXPECTATIONS_GATE | Block until user input |
| RULE 2 | RED_PHASE | Execute autonomously |
| RULE 3 | IMPLEMENT_GATE | Block until "implement" |
| RULE 4 | RED validation | Require behavioral failure |

## Related Skills

- `tdd-cycle` — RED -> GREEN + CLEAN CODE mechanics
- `tdd-testing-patterns` — Test doubles, fixtures, assertions
- `tdd-core-patterns` — Unit testing for hexagon (sociable tests)
- `tdd-integration-patterns` — Integration testing with real infrastructure
- `tdd-e2e-patterns` — E2E testing through HTTP boundary
