---
name: tell-dont-ask-audit
description: Audit FamilyOs's Application layer for "Tell, Don't Ask" violations and Law of Demeter (LoD) chains. Catches business logic that has leaked from aggregates/VOs into use cases — property chains 3+ deep, VO construction inside handlers, conditional mutations driven by raw aggregate state, repository ports accepting destructured VO parts. Use when reviewing a new use case, doing a quarterly debt pass on a BC, or before extracting a behavior to a new aggregate. Pairs with `technical-debt-audit` (BC-wide grid) and `outbox-pattern` (the other "leaked-from-domain" smell).
---

# Skill: Tell, Don't Ask audit (FamilyOs)

**Focus:** make sure the **application layer tells** domain objects what to do, never **asks** them for fields to compute, branch, or build with. When a use case starts reading three properties of an aggregate, that triangle is a domain method waiting to be born.

This skill is the companion to the `Application Layer Rules` and `Domain Layer Rules` sections in `CLAUDE.md`. A typical audit pass turns up a handful of leaks — none of them dramatic, all of them the same shape: VO construction or property chains escaping the domain because the handler had a primitive in hand and a deadline.

---

## The two laws, in one sentence each

- **Tell, Don't Ask (Cunningham):** if you read an object's state to make a decision, the decision belongs on the object.
- **Law of Demeter (Lieberherr):** a method should only talk to its parameters, its fields, objects it creates, and its direct collaborators — **not** to friends-of-friends. `a.B.C.D` is the canonical violation.

In FamilyOs's hexagon, both reduce to one rule: **business logic does not live in the application layer.** The use case orchestrates side effects (load, save, dispatch). The aggregate owns the invariants.

---

## The 6 smells (refuse on sight)

1. **3+ dotted chain on a domain object inside a use case.**
   `session.Id.Value.ToString()`, `aggregate.Owner.Address.City`, `candidate.Pattern.Kind.Name`. The chain is asking. Ask the aggregate directly: `session.IdAsString()` or change the port to accept the VO.

2. **Unwrapping a VO to pass its primitive to a port.**
   `repository.Find(character.Region, character.RealmSlug, character.Name)` — the port should accept `WowCharacterRef`. Unwrapping happens inside the adapter implementation, where the EF Core query lives.

3. **`new SomeVo(aggregate.X, aggregate.Y, ...)` inside a use case.**
   The use case is acting as a factory for a domain object. Move it: add `static SomeVo.From(aggregate)` or `aggregate.ProjectAsSomeVo()`.

4. **Reading a command DTO field-by-field to build a domain record.**
   `new RealizedSlot(TimeSlotId.From(s.X), new TimeRange(s.A, s.B), new Money(s.Amt, ...), ...)`. Add `static RealizedSlot.Create(string, DateTime, DateTime, decimal, ...)` and let the factory own the VO construction. The use case calls one line.

5. **`if (aggregate.Status == X)` followed by `aggregate.Foo = Y` (or equivalent through a setter-disguised method).**
   The conditional is an invariant. Move both to a domain method returning `Result`.

6. **Repository signature `Find(prim a, prim b, prim c)` where `(a, b, c)` are the parts of one VO.**
   Change the port. If a query needs to build the VO from raw HTTP primitives, do it once in the query handler before calling the port.

---

## What is **not** a violation

- Reading `aggregate.Id` to pass to another repository/aggregate — IDs are the public contract.
- Reading one property to project into a response DTO (read-side, queries).
- **Cross-BC mapping in a use case** (anti-corruption layer): mapping `KnowledgeMining.PatternKind` → `EncounterKnowledge.UseCaseKind` is an ACL. Neither domain should know the other. Keep it in the use case.
- **Snapshot access across BC boundaries**: snapshots are the cross-BC integration contract. Reading `encounterSnapshot.UseCases.SelectMany(...)` from another BC's use case is by design.
- Reading a property inside the infrastructure adapter to assemble an external payload (`new Claim("sid", sessionId.Value.ToString())` inside `JwtTokenGenerator`). The leaf adapter that owns the wire format is allowed to know.

---

## Audit checklist

Per use case, in order:

1. Open the handler. Read it top to bottom once.
2. Mark every dot chain of length ≥ 3 on a domain object. Each is a candidate violation.
3. Mark every `new Xxx(...)` where `Xxx` is a domain VO/record/entity. If two or more constructor args come from a single DTO/command/aggregate, it's a candidate.
4. Mark every `if (something.Property)` followed by mutation calls. Candidate.
5. Mark every port call where 2+ args destructure one VO. Candidate.
6. For each candidate, apply the decision rule:
   > **If removing this read would also remove a write or a decision, the logic is domain logic. Move it.**
7. Skip if the candidate is (a) a cross-BC ACL mapping, (b) read-side projection, or (c) inside an infrastructure adapter.

---

## Where to move logic (by smell)

| Smell | Destination | Shape |
|---|---|---|
| Chain `agg.A.B.C` | Method on `agg` | `agg.MeaningfulName()` |
| VO construction from DTO | Static factory on the VO/record | `static VO Create(prim a, prim b, ...)` |
| Conditional mutation | Method on aggregate returning `Result` | `agg.DoX(args) → Result` |
| Repo `Find(a, b, c)` of one VO | Port signature change | `Find(VO key, ct)` |
| ACL mapping cross-BC | Use case (stay put) | `private static MapKind(...)` |
| Adapter-only unwrap | Inside the adapter (stay put) | `vo.Value.ToString()` inside `JwtTokenGenerator` |

---

## Worked example (Engagements)

**Before** — `RecordRealizedSlotsUseCase`:

```csharp
List<RealizedSlot> domainSlots = [.. command.Slots.Select(s => new RealizedSlot(
    SlotId: TimeSlotId.From(s.SlotId),
    Period: new TimeRange(s.StartUtc, s.EndUtc),
    Rate: new Money(s.RateAmount, Currency.From(s.CurrencyCode)),
    NoteKey: new TranslationKey(s.NoteKey),
    EngagementId: command.EngagementId,
    RecordedAt: now))];
```

Smell #4 (DTO field-by-field VO construction).

**After** — factory on the domain record:

```csharp
// Engagements.Domain
public sealed record RealizedSlot(...)
{
    public static RealizedSlot Create(
        string slotId, DateTime startUtc, DateTime endUtc,
        decimal rateAmount, string currencyCode,
        string noteKey, EngagementId engagementId, DateTime recordedAt) =>
        new(
            TimeSlotId.From(slotId),
            new TimeRange(startUtc, endUtc),
            new Money(rateAmount, Currency.From(currencyCode)),
            new TranslationKey(noteKey),
            engagementId,
            recordedAt);
}

// Engagements.Application
List<RealizedSlot> domainSlots = [.. command.Slots.Select(s => RealizedSlot.Create(
    s.SlotId, s.StartUtc, s.EndUtc,
    s.RateAmount, s.CurrencyCode,
    s.NoteKey, command.EngagementId, now))];
```

Test impact: the domain factory becomes the single seam for invariants on realized-slot construction. The use case shrinks to one expression. The `Result` / `ArgumentException` boundary stays where it is.

---

## Worked example (Identity)

**Before** — six call sites:

```csharp
var accessTokenData = tokenGenerator.GenerateAccessToken(user, session.Id.Value.ToString());
```

Smell #1 (chain length 3 on domain object) ×6.

**After** — port accepts the VO; the wire-format conversion lives in the adapter:

```csharp
// Identity.Application/Ports/ITokenGenerator.cs
TokenData GenerateAccessToken(User user, SessionId sessionId);

// Identity.Application — caller
var accessTokenData = tokenGenerator.GenerateAccessToken(user, session.Id);

// Identity.Infrastructure/Security/JwtTokenGenerator.cs — leaf adapter, knows JWT
new Claim("sid", sessionId.Value.ToString())
```

The chain didn't disappear — it moved to where the responsibility actually lives (JWT formatting is infrastructure).

---

## Anti-patterns and gotchas

- **Don't over-correct.** A two-step access `user.Id.Value` to feed an external HTTP claim, **inside the infrastructure adapter that owns the JWT contract**, is fine. The rule is about the application layer.
- **Don't move ACL mapping into the domain.** `MapKind(PatternKind k) → UseCaseKind` mixes two BCs' enums. Neither domain should depend on the other. Keep ACL in the use case.
- **Don't add a factory just to wrap a single ctor call.** If `new VO(x)` is already one line and there is no validation/branching, a `static Create(x)` adds noise. The factory earns its keep when it owns ≥ 2 inputs **or** validation.
- **Don't refactor the snapshot contract.** Cross-BC snapshots are read-side projections by design. The fact that another BC reads three fields is the integration contract, not a smell.
- **Don't bring a mocking framework to fix a port-shape problem.** If the port takes the wrong type, the fix is the port, not a fake that papers over it.

---

## When this skill is **not** the right tool

- Architecture tests fire — those enforce structural rules (no infra → domain), not behavioral leaks. Use NetArchTest.
- You're considering whether a behavior should be its own aggregate vs. a method on an existing one. That's a bounded-context-modeling question; pair with `technical-debt-audit` or a Plan agent.
- You suspect missing invariants (the aggregate accepts garbage). That's a TDD-from-properties gap; pair with `tdd-cycle`.

---

## Quick scan (one-liners)

Find suspicious chains in use cases:

```bash
grep -rn "\.\w\+\.\w\+\.\w\+" src/*/*.Application/UseCases/**/*.cs | grep -v "Result<" | grep -v "TestFixtures"
```

Find VO construction inside use cases:

```bash
grep -rEn "new [A-Z]\w+\(" src/*/*.Application/UseCases/ | grep -v "Result\.\|Failure\|new List\|new Dictionary"
```

Find repository ports that destructure VOs:

```bash
grep -rEn "(string region|string realmSlug|string characterName)" src/*/*.Application/Ports/
```

These are starting points, not verdicts — review each hit against the 6 smells and the "not a violation" list.
