Your task is to generate **unit tests for the core domain (hexagon only)** of this project and write them into a **single Markdown file**.

---

## INPUT
- Read the file: **$ARGUMENTS**
- Treat this file as the **functional specification** of the system.

---

## GOAL
Produce a **Markdown document** that acts as:
- A test plan
- A TDD progression guide
- A business-rule specification

This document must contain **all unit tests**, grouped by **User Story**, and nothing else.

---

## METHODOLOGY (MANDATORY)

### 1. User Story Extraction
- Identify and explicitly state **User Stories** inferred from the specification.
- Each User Story must become a **section** in the Markdown file.

---

### 2. Business Rules & Scenarios
- For each User Story:
    - Extract business rules
    - Derive meaningful scenarios
    - Prefer core intent over edge-case completeness

---

### 3. FLFI -- Final Label First Implementation
- Each test MUST have a **label that expresses the FINAL business rule**.
- The label must remain valid even if:
    - The scenario is initially simplified
    - Some constraints are ignored temporarily
- Never reflect implementation details in test labels.

---

### 4. Hexagonal Architecture Constraints
Tests MUST:
- Target use cases, domain services, aggregates, or value objects

Tests MUST NOT:
- Reference frameworks, persistence, HTTP, UI, APIs, databases
- Mention adapters or concrete implementations

Assume dependencies are **inverted**.

---

### 5. Unit Test Philosophy
- Tests drive design
- Tests express intent
- Tests read as executable specifications
- Avoid over-specifying interactions unless required by a business rule

---

## OUTPUT FORMAT (STRICT)

At the end, **create or overwrite a single Markdown file** named: `core-tests.md`

### Markdown Structure

For each User Story:

```md
## User Story: <explicit description>

### Tests

- [ ] **Should_[Outcome]_When_[Condition]**
  _Business rule:_ <short explanation>
  _Notes:_ <optional -- mention if scenario is intentionally simplified>

- [ ] **Should_[Outcome]_When_[Condition]**
  _Business rule:_ <short explanation>
```
