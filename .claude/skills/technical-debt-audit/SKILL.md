---
name: technical-debt-audit
description: Periodic technical-debt audit of the FamilyOs backend. Four-axis grid (design-pattern compliance, code smells, test coverage, providers/email surface), per-BC scoring, P0/P1/P2 severity, remediation plan template. Use when running a quarterly debt review, before a major refactor, after a pivot, or when onboarding a new contributor who needs the lay of the land.
---

# Skill: Technical-debt audit (FamilyOs backend)

**Focus:** produce, on demand, a reproducible debt snapshot of the backend (`src/`, excluding `src/Web/`). Outcome: a `docs/audits/YYYY-MM-technical-debt-audit.md` document with a composite score, top 10 actionable items, and a 2-wave remediation plan.

This skill writes to `docs/audits/YYYY-MM-technical-debt-audit.md`. It has not been run on FamilyOs yet; the closest existing example in that folder is the agent-readiness review `docs/audits/2026-07-agent-readiness.md`.

---

## When to invoke

- Quarterly debt review.
- Before a major refactor (e.g. swapping the event bus, splitting a BC).
- After a strategic pivot (e.g. a change in the module roadmap or the sharing model).
- When a new lead engineer joins and needs the lay of the land.
- When CI starts flapping and you suspect it's mapping or test-isolation drift.

**Don't invoke for:** a single-file refactor, a bug fix, or a code review of a PR. The audit grid is for *codebase-wide* judgement.

---

## The four axes

Each axis is scored 1–10 independently, then composed. Axes are intentionally orthogonal — don't double-count.

| # | Axis | Scope | Output |
|---|---|---|---|
| 1 | **Design-pattern compliance** | DDD building blocks, hexagonal layering, `CLAUDE.md` hard rules | Score + top 10 violations with `file:line` |
| 2 | **Code smells** | TODO/FIXME, generic catches, `Console.*`, magic numbers, length, duplication, migrations, smell density | Score + smell inventory table + top 5 actionable |
| 3 | **Test coverage & quality** | Per-BC unit/integration/E2E counts, mocking framework presence, naming, Stryker | Score + per-BC matrix + top 5 lacunes |
| 4 | **Providers & email surface** | Resilience of external-service adapters (HTTP), outbox-backing, fakes, options validation | Score + provider-by-provider checklist |

Composite = weighted average (0.30 / 0.20 / 0.30 / 0.20). Tune the weights only when justified by codebase shift.

---

## How to run — orchestration

Spawn four parallel `Explore` sub-agents, one per axis. Each gets a self-contained prompt and reports back in ≤ 800 words. **You** synthesise into the audit doc.

The starting-point prompts are in `references/agent-prompts.md`. Tweak them to the current state of the codebase before each run.

Do not run the audit as a single mega-prompt to one agent — context overflow kills the result. The whole point is to fan out.

---

## Axis 1 — Design-pattern compliance

### What to check

| Pattern | What to grep / read | Pass criterion |
|---|---|---|
| Snapshot pattern | `ToSnapshot()` / `FromSnapshot()` count per aggregate | Every aggregate has both; every EF entity has both; repositories round-trip via snapshot. |
| Outbox pattern | `IOutboxUnitOfWork` usages; `OutboxProcessor` presence | Domain events flow `Aggregate.RaiseDomainEvent → IOutboxUnitOfWork.SaveChangesAsync → OutboxProcessor → IEventDispatcher`. |
| Layer dependencies | `*.Domain.csproj` references | Only `SharedKernel`. `*.Application` adds `Domain`. `*.Infrastructure` adds both. No reverse. |
| `ICurrentDateTimeProvider` | `grep "DateTime\\.UtcNow\|DateTime\\.Now" src/*/[A-Z]*/[A-Z]*.{Domain,Application}/` | Zero hits in Domain or Application. Adapters allowed via injected provider. |
| `sealed` | `grep "^public class " src/` minus tests/EF/DI/Repository | Every concrete class is `sealed`. |
| Strongly-typed IDs | `readonly record struct *Id` in `*.Domain/.../ValueObjects/` | Every aggregate has its own `*Id`. No cross-aggregate raw `Guid`. |
| `Result<T>` | `throw new ` in `*.Application/UseCases/` | Zero hits. Business errors return `Result.Failure(TranslationKey.X)`. |
| No async in Domain | `grep "async (Task|ValueTask)" src/*/[A-Z]*/[A-Z]*.Domain/` | Zero hits. |
| Naming convention | `{Action}{Entity}UseCase`, `{Action}{Entity}Command`, `Get{Entity}Query`, `I{Entity}Repository`, `EfCore{Entity}Repository`, `{Entity}{Action}Event`, `{Entity}Entity` | Spot-check 10 use cases. |
| No mocking frameworks | `grep "Moq\\|NSubstitute\\|FakeItEasy" src/**/*.csproj` | Zero hits. All test doubles hand-written. |

### Scoring rubric

| Score | Meaning |
|---|---|
| 10 | Every pattern compliant; architecture tests enforce it. |
| 8–9 | One or two patterns drift in 1–2 files. |
| 6–7 | A pattern drifts across multiple files or one critical infrastructure file (Outbox, JWT, parser). |
| ≤ 5 | A pattern is absent or systematically violated. Refactor before more feature work. |

### Severity for findings

- **P0**: direct `DateTime.UtcNow` in `*.Domain/`; missing `Snapshot` on an aggregate that's already persisted; `Result<T>` bypassed with exception in `*.Application/`.
- **P1**: direct `DateTime.UtcNow` in `*.Application/` or in critical infrastructure (JWT, outbox); non-`sealed` concrete class; missing strongly-typed ID on a new aggregate.
- **P2**: naming drift; cosmetics.

---

## Axis 2 — Code smells

### What to count (with thresholds)

| Metric | Target | Warn | Fail |
|---|---:|---:|---:|
| `TODO`/`FIXME`/`HACK`/`XXX` in C# + TS | 0 | ≤ 5 | > 10 |
| `#pragma warning disable` (non-generated) | 0 | ≤ 2 | > 5 |
| `throw new NotImplementedException` outside `*.UnitTests/` | 0 | ≤ 1 | > 3 |
| `catch (Exception` with no log or re-throw | 0 | ≤ 2 | > 5 |
| `Console.WriteLine` / `Console.Error.Write*` in `src/` (excl. Aspire dev) | 0 | ≤ 2 | > 5 |
| Magic numbers in Domain (numeric literals not via named constant) | 0 | ≤ 3 | > 10 |
| Hardcoded `Guid` literals outside tests | 0 | ≤ 1 | > 3 |
| Method > 50 lines | ≤ 5 | ≤ 15 | > 30 |
| Class > 500 lines | ≤ 2 | ≤ 5 | > 10 |
| Method with > 5 parameters | ≤ 5 | ≤ 15 | > 30 |
| Skipped tests (`[Fact(Skip=…)]`, `xit`) | 0 | ≤ 2 | > 5 |
| Frontend `any`, `@ts-ignore`, `@ts-expect-error` | 0 | ≤ 3 | > 10 |
| Frontend `console.log` outside Storybook | 0 | ≤ 2 | > 5 |
| Committed secrets / API keys in `appsettings.json` | 0 | ≤ 1 (clearly-labelled dev) | > 1 |
| Migrations named `Fix*`, `Temp*`, `Hotfix*` | 0 | ≤ 1 | > 3 |

### Scoring rubric

10 = all green. Subtract 1 per warn-tier metric, 2 per fail-tier.

### Severity heuristics

- **P0** when the smell ships incorrect behaviour to production (`Console.WriteLine` in the outbox processor = no observability of failures; committed prod-looking secret).
- **P1** when the smell rots maintainability (over-broad catches, methods > 100 lines).
- **P2** otherwise.

---

## Axis 3 — Test coverage & quality

### What to compute

For each BC under `src/`:

| Metric | Source |
|---|---|
| Unit-test files & test count | `find src/{BC}/{BC}.Application.UnitTests/ -name '*Tests.cs'`; `grep -c '\\[Fact\\]\\|\\[Theory\\]'` |
| Integration test count | `find tests/{BC}.IntegrationTests/` (often zero — that's the finding) |
| E2E test count | `tests/FamilyOs.Scheduling.E2E.Tests/`, `tests/FamilyOs.Identity.E2E.Tests/` |
| Architecture-rule count | `tests/FamilyOs.ArchitectureTest/` |
| Mocking framework presence | `grep -r "Moq\\|NSubstitute\\|FakeItEasy" src/`. Must be zero. |
| AAA / GWT comment presence | `grep -r "// Arrange\\|// Act\\|// Assert\\|// Given\\|// When\\|// Then" src/**/UnitTests/` |
| `Should_X_When_Y` naming compliance ratio | total `Fact`/`Theory` vs those matching the pattern |
| Skipped tests count | `Fact(Skip = …)` occurrences |
| Stryker config presence | `stryker-config.json` + CI wiring |

### Scoring rubric

Per-BC: score = 0.4 × unit + 0.3 × integration + 0.2 × E2E + 0.1 × architecture (all normalised).

Codebase-level test score = weighted by BC LOC.

### Severity

- **P0**: a public-API BC has zero E2E; a persistence-layer aggregate has zero integration test (snapshot mapping unverified).
- **P1**: Stryker config exists but CI doesn't run it; a BC has < 3 unit tests.
- **P2**: naming compliance < 90 %.

---

## Axis 4 — Providers & email surface

### What to check

For each provider in `src/Providers/` and each HTTP adapter in `*.Infrastructure/`:

| Check | Pass criterion |
|---|---|
| Port + adapter split | `IEmailSender` / `ISmsSender` / `IXxxClient` in `Kernel.Shared` or `*.Application`; adapter in `Infrastructure` or `Providers`. |
| Options binding | `services.Configure<TOptions>(config.GetSection(…))`. |
| Options validation at startup | `AddOptions<TOptions>().ValidateDataAnnotations().Validate(…).ValidateOnStart()`. |
| HttpClient via `IHttpClientFactory` | `services.AddHttpClient<I, Impl>(…)`. |
| Polly / standard resilience | `AddStandardResilienceHandler()` or explicit `Polly` policy. |
| Outbox-backed delivery for mutating external calls | Send goes through outbox, not in-line `await`. (Critical for transactional email / SMS.) |
| Fake implementation | `Fake{Provider}` in `Test.Shared` or a parallel `UnitTests` project. |
| Unit test of the adapter | At least happy path + one failure mode, via a hand-written `HttpMessageHandler`. |
| Honest contract | Every input field on the input record is honoured by the adapter. (See the "attachments declared but ignored" finding.) |
| Secrets handling | API keys via `IOptions`, not committed to `appsettings.json`. |

### Scoring rubric

| Score | Meaning |
|---|---|
| 9–10 | Outbox-backed delivery + Polly + fake + tests + validation. |
| 7–8 | Polly + fake + tests but no outbox (acceptable for non-mutating reads). |
| 5–6 | Validation + fake but no resilience policy. |
| ≤ 4 | Naive `HttpClient.PostAsJsonAsync` + `EnsureSuccessStatusCode()` + no tests. |

### Severity

- **P0**: transactional email / SMS sent fire-and-forget (no outbox, no retry). A 5xx upstream = lost email = locked-out user.
- **P0**: input contract field silently ignored (attachments, CC, BCC).
- **P1**: no Polly on a write-side HTTP call.
- **P2**: no `ValidateOnStart()`.

---

## Composite score & write-up

Compose: `0.30 × Axis1 + 0.20 × Axis2 + 0.30 × Axis3 + 0.20 × Axis4`.

Round to one decimal. The score is the headline, but it's the *findings* that drive the work.

Document template: `references/audit-doc-template.md`. Copy, fill in, save to `docs/audits/YYYY-MM-technical-debt-audit.md`.

---

## Remediation plan — three-wave format

Always present remediation in three waves with concrete effort + impact:

| Wave | Horizon | Composition |
|---|---|---|
| **Wave 1** | This week | Quick wins (each ≤ 2 h), all P0s that are 1-file fixes. |
| **Wave 2** | This sprint | Structural changes (each ≤ 2 d). New test layers. New skills / architecture tests. |
| **Wave 3** | This quarter | Polish, naming, opt-in adopting the new patterns. |

Each item in the plan: file path(s), effort estimate, impact statement, owner role. The wave format in `docs/harness/playbooks/repository-review.md` is the reference shape.

---

## Anti-patterns when running this audit

1. **Synthesising in the sub-agent.** Sub-agents report; you score. Don't ask a sub-agent for "the verdict" — they don't have the cross-axis context.
2. **Reading the sub-agent transcript files directly** (the `.output` files in `/tmp/claude-*/tasks/`). They are JSONL and will overflow context. Read only the `<result>` block delivered to the parent.
3. **Auto-fixing during the audit.** The audit produces a remediation plan. Fixes are separate PRs. Mixing the two pollutes the audit signal.
4. **Recomputing the LOC numbers by re-running `wc -l` in every section.** Capture once at the top, reference downstream.
5. **Padding to "fill" the doc.** A 600-line audit with 50 lines of substance is worse than a 200-line audit with 200 lines of substance. The doc length target is *exhaustive* coverage of real findings, not coverage by volume.

---

## References

| Need | File |
|---|---|
| Sub-agent prompts that worked | `references/agent-prompts.md` |
| Audit-doc template | `references/audit-doc-template.md` |
| Closest existing audit | `../../docs/audits/2026-07-agent-readiness.md` |

Pairs with:
- `outbox-pattern` — the most-violated pattern in the May audit.
- `secondary-adapter-pattern` — covers the providers axis.
- `transactional-email` — covers the email-specific findings.
- `database-performance-audit` — overlapping concerns on persistence.
- `tdd-cycle` / `tdd-core-patterns` — feeds Axis 3.
