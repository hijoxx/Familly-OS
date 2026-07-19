# FamilyOs - Architecture & Development Rules

## Mission

**FamilyOs** est un **OS personnel & de gestion du foyer**. Chaque personne y
stocke ses données, gère son planning, et les partage de façon **scopée** à
travers un graphe de personnes et de cercles — foyer, famille élargie,
intervenants, amis. Chaque donnée appartient à quelqu'un et n'est visible que
du sous-ensemble précis du graphe qui la concerne. **Jamais de donnée « publique
dans le compte ».**

Ce n'est pas un outil de télégestion ni un outil déclaratif : la coordination
reste informelle, comme dans la vraie vie. Le produit remplace les bricolages
actuels (calendriers papier, calendriers partagés génériques, messages, mémoire)
par une **source de vérité consultable** — l'emploi à domicile n'étant qu'un cas
d'usage parmi d'autres du même moteur.

La vision produit complète est dans [`docs/product-brief.md`](docs/product-brief.md).
Le mapping vision → architecture est dans [`docs/architecture.md`](docs/architecture.md).

### Principes de conception (contraintes domaine)

- **Scoping par défaut** : la visibilité se définit par ressource et par lien
  (personne ou cercle), **pas par compte**. On voit les créneaux de son jardinier
  *chez soi*, pas son agenda entier.
- **Un fait existe une fois** : un créneau, une tâche, un document, une note sont
  uniques et se *projettent* différemment selon qui regarde.
- **L'agenda comme surface universelle** : tout ce qui porte un horaire (créneau
  d'intervenant, tâche assignée, rappel d'échéance) se projette dans l'agenda des
  personnes de son scope. **Un seul mécanisme de projection** pour toute la
  plateforme.
- **Informel par design** : pas de workflow de validation, pas de scellement, pas
  de signature. La transparence remplace la procédure : en cas de doute, chacun
  consulte l'historique et compare.
- **Historique tracé** : toute modification est un **événement métier**
  (journal append-only), jamais un état écrasable.
- **Aucune donnée légale** : pas de calcul de cotisations/impôts, pas
  d'intégration avec un organisme national. Le produit fournit les chiffres et
  l'historique ; l'utilisateur en fait ce qu'il veut.
- **International par conception** : dates en **UTC + fuseau de l'utilisateur**,
  montants en **devise du contexte**, **aucune règle nationale** dans le domaine.

---

## Bounded Contexts (cible)

| BC | Rôle |
|---|---|
| **Identity** | Personnes (identité unique, multi-cercles), authentification, comptes, invitations. |
| **Circles** | Le socle de partage : cercles (foyer, famille, intervenants…), `Membership`, `Scope`, résolution de visibilité (ressource × lien). |
| **Scheduling** | Agenda personnel + graphe de plannings partagés : `TimeSlot`, projection scopée dans l'agenda (modules 1-2). |
| **Engagements** | Relation intervenant (rattachement temporaire) : `Engagement` (activité, taux, devise, récurrence), créneaux réalisés, ajustements tracés, `MonthlyStatement` (module 3). |
| **Tasks** | Tâches & courses assignables + listes attachables (modules 4, 8). |
| **Documents** | Coffre documents, stockage personnel + partage scopé (module 5). |
| **Deadlines** | Échéances & rappels liés à un document ou autonomes, projetés dans l'agenda (module 6). |
| **Notes** | Notes & infos pratiques du foyer, scopées (module 7). |
| **Directory** | Annuaire contacts & prestataires du foyer (module 9). |
| **Expenses** | Dépenses simples attachées à un créneau / tâche / liste, sans comptabilité ni fiscalité (module 10). |

Couplage cross-BC **strictement par events (outbox) + ports**. Aucun import
croisé de `*.Domain`.

**Socle v0 = `Identity` + `Circles` + `Scheduling` + `Engagements`** (modules
1-2-3). Le socle v0 implémente le scoping et la projection **strictement
nécessaires** aux modules 1-3 ; les abstractions générales (moteur de scope, de
projection) **s'extraient quand les modules 4-6 arrivent, pas avant** — pas de
moteur générique anticipé.

---

## Architecture: Hexagonal / Clean Architecture + DDD

### Layer Dependencies (Strict)

```
Domain → SharedKernel only
Application → Domain + SharedKernel
Infrastructure → Application + Domain + SharedKernel
API (Primary Adapter) → Infrastructure + Application + Domain + SharedKernel
```

**NEVER** reverse these dependencies. Architecture tests enforce this automatically.

### Bounded Context Structure

Each bounded context has its own set of projects:

```
src/{BoundedContext}/
├── {BC}.Domain/              # Aggregates, Entities, Value Objects, Domain Events
├── {BC}.Application/         # Use Cases, Ports (interfaces), Commands, Queries
├── {BC}.Infrastructure/      # Adapters (EF Core repos, external services, fakes)
└── {BC}.Application.UnitTests/ # Unit tests for use cases
```

### Domain Layer Rules

- **NO** EF Core, no ORM, no framework references
- **NO** `DateTime.Now` or `DateTime.UtcNow` — use `ICurrentDateTimeProvider`
- **NO** async methods — domain is synchronous
- **NO** public setters — use factory methods and domain methods
- **NO** DTOs, Helpers, or Managers — use proper DDD building blocks
- **ALL** invariants enforced in aggregates
- **ALL** domain events are immutable records implementing `IDomainEvent`
- **ALL** exceptions are sealed
- **ALL** IDs are strongly typed Value Objects
- Aggregates reference other aggregates by ID only (no direct references)
- Use `sealed` on all concrete classes by default

### Application Layer Rules

- Use cases implement `IUseCase<TCommand>` or `IUseCase<TCommand, TResult>`
- Queries implement `IQuery<TRequest, TResult>`
- Commands and queries are immutable records
- Return `Result<T>` or `Result` — never throw for business errors
- Port interfaces (repositories, external services) defined here
- **NO** business logic — delegate to domain
- **NO** direct infrastructure dependencies
- **Commands carry domain enums, not primitive `int?`/`string`** when the value is
  a business concept. Mapping primitive → enum happens once at the API boundary
  (controller / Minimal API handler), not inside the use case. Exception: `int?`
  is acceptable for partial-update commands where `null` means "do not change".

### Tell, Don't Ask & Law of Demeter

The application layer **tells** aggregates what to do; it never **asks** them for
state to decide what to do next. Logic that reads multiple fields of a domain
object to compute a value, build another VO, or branch on invariants belongs
**inside the domain**.

**Refuse on sight (use case smells):**

- `aggregate.PropA.PropB.PropC` — any chain of 3+ dotted accesses on a domain
  object. Ask the aggregate for what you need (`aggregate.SomethingMeaningful()`).
- `aggregate.Foo.Value` passed to a port — the port should accept the VO, not the
  unwrapped primitive. Unwrapping happens **inside** the infrastructure adapter
  that owns the external contract.
- `new SomeVo(aggregate.X, aggregate.Y, aggregate.Z)` inside a use case — add a
  factory on the VO or a method on the aggregate that returns the VO.
- `if (aggregate.Status == X && aggregate.SomeFlag)` followed by a mutation — the
  conditional belongs in a domain method that returns `Result`.
- Repository signature like `Find(string a, string b, string c)` where
  `(a, b, c)` are the parts of one VO — change the port to accept the VO.
- Mapping a primitive-carrying DTO to a domain record by reading every field in
  the use case — add a `static DomainRecord.Create(...)` factory that accepts the
  primitives and owns the VO construction.

**Allowed (not violations):**

- Reading `aggregate.Id` to pass it to a repository or another aggregate — IDs are
  the contract.
- Reading a single property to project it into a response DTO (queries / read-side).
- Cross-BC mapping in a use case (anti-corruption layer): mapping a kind from one
  BC's enum to another's stays in the use case, not in either domain.
- Snapshot pattern access on cross-BC snapshots — the snapshot is the cross-BC
  contract.

**Decision rule:** if removing the read of property `X` would also remove a write
or a decision, that logic is domain logic. Move it.

### Infrastructure Layer Rules

- Repository implementations use EF Core
- **Snapshot Pattern** mandatory: `Aggregate.ToSnapshot()` / `Aggregate.FromSnapshot()`
- Persistence models (entities) are separate from domain models
- EF Core configurations in `Persistence/Configurations/`
- Persistence models in `Persistence/Models/`
- Fake implementations for testing in `Persistence/Repositories/Fake/`
- Each BC has its own `DbContext` with its own schema

### API Layer Rules

- Controllers are thin — map HTTP to use cases via Mediator
- Use kebab-case for routes
- Controllers must have `[ApiController]` and `[Route]` attributes
- Inject `IMediator` only
- **NO** domain logic in controllers

### Frontend / UI Rules

- **NEVER display a raw identifier to the user.** No GUIDs, database keys, or enum
  integers are ever rendered in the UI. They are data — resolve them to a
  human-readable, i18n-localized **name** before display.
  - Enum integers (e.g. `TimeSlotStatus`, `TaskStatus`) → a localized label via an
    i18n key, never the number.
  - Entity ids that need a name (person, circle, engagement) → resolve the name in
    the **read query / API projection** (preferred, avoids client fetch
    waterfalls) so the response carries the name; the id may stay in the payload
    **only** as a React key, never as displayed text.
  - When a name cannot be resolved, show a localized fallback (e.g. "Personne
    inconnue"), never the raw id.
- All user-facing strings go through the i18n layer (`@familyos/i18n` keys +
  translations), never hardcoded literals.
- **Dates and money follow the viewer's context**: render a `TimeSlot` in the
  viewer's timezone (stored UTC), and an amount in its own currency — never assume
  a national locale in the domain.

---

## Primary Constructors (Mandatory outside Domain)

All classes and structs **outside of the Domain layer** that need to accept
parameters MUST use [primary constructors](https://learn.microsoft.com/en-us/dotnet/csharp/whats-new/tutorials/primary-constructors).
Records already use this syntax by design and are compliant by default.

**Scope:** `Application`, `Infrastructure`, `Api`, `Providers`, `ServiceDefaults`,
`Test.Shared`, tests.

**Excluded:** anything under `*.Domain` projects — aggregates, entities, and value
objects must keep explicit factory methods and private constructors to enforce
invariants. A primary constructor cannot validate its parameters, so it is unsafe
for the domain.

```csharp
// ✅ Good — primary constructor
public sealed class EndEngagementUseCase(
    IEngagementRepository repository,
    IOutboxUnitOfWork unitOfWork)
    : IUseCase<EndEngagementCommand>
{
    public async Task<Result> HandleAsync(EndEngagementCommand cmd, CancellationToken ct)
        => await repository.GetById(cmd.Id)...;
}

// ❌ Bad — explicit constructor body
public sealed class EndEngagementUseCase : IUseCase<EndEngagementCommand>
{
    private readonly IEngagementRepository _repository;
    private readonly IOutboxUnitOfWork _unitOfWork;

    public EndEngagementUseCase(IEngagementRepository repository, IOutboxUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }
}
```

**Rules:**

- A class/struct with any parameterized constructor outside Domain MUST declare it
  as a primary constructor on the type declaration.
- Parameterless types (no constructors needed) are fine as-is.
- Static classes and interfaces are not in scope.
- If you need overloaded constructors, the primary constructor is the canonical
  one; other constructors chain to it via `: this(...)`.
- `private` / `protected` constructors are allowed (factory pattern). A primary
  constructor cannot be made narrower than the type's accessibility, so a
  `private` ctor with a public factory is the only way to gate construction.
- Architecture test `PrimaryConstructorConventionTests` enforces this rule.

**Opt-out:** if a constructor cannot be expressed as a primary constructor —
because its body subscribes to events, calls instance methods on `this`, mutates
inherited base-class state, or has init ordering that field initializers cannot
express — annotate it with a `// non-primary: <reason>` comment on the line
immediately above the constructor. The architecture test recognizes this marker
and skips the violation. Use sparingly; the reason must explain *what*
primary-ctor mechanic the code needs that doesn't exist.

---

## Technical Debt Policy (Mandatory)

**On ne laisse jamais de dette technique non traitée à la fin d'une session.**

Quand un audit ou un refactor identifie de la debt (P0 / P1 / P2), on la liquide
dans la même session :

- **Pas de « noté pour plus tard ».** Si un finding est listé dans un audit, il est
  traité — ou explicitement repoussé avec une raison concrète documentée dans le
  message de l'utilisateur (ex: « blocked sur un choix produit », « scope hors du
  module audité »), pas pour économiser du temps.
- **Pas de « remaining debt » dans les récap de session.** Si on ne peut pas finir,
  on découpe en plusieurs PRs/commits et chaque PR mergée a son scope clos, pas une
  trainée de TODO.
- **Une refonte non finie est une régression**, pas une étape. Si on commence à
  uniformiser un pattern, on le finit sur la totalité du périmètre annoncé.
- **Les exceptions sont rares et doivent être documentées dans le code.** Pas de
  `// TODO: refactor later`. Si une exception est légitime (ex: dépendance externe
  bloquante), on la nomme avec un lien vers le ticket de suivi.

Cette règle vaut pour tous les axes : domain modeling, API design, design system,
frontend conventions, tests. Elle prime sur l'envie de « livrer vite » un patch
partiel.

---

## Snapshot Pattern (Mandatory)

Domain aggregates expose `ToSnapshot()` / `FromSnapshot()` for persistence
decoupling:

```csharp
// Domain Aggregate
public MySnapshot ToSnapshot() => new(Id.Value, Name, Status);
public static MyAggregate FromSnapshot(MySnapshot snapshot) => new(...);

// Persistence Entity (Infrastructure)
public MySnapshot ToSnapshot() => new(Id, Name, Status);
public static MyEntity FromSnapshot(MySnapshot snapshot) => new() { ... };

// Repository: Domain → Snapshot → Entity (save) / Entity → Snapshot → Domain (load)
```

---

## Outbox Pattern

- Domain events are collected in aggregates via `RaiseDomainEvent()`
- `IOutboxUnitOfWork` wraps save + event capture in a transaction
- `OutboxProcessor` background service dispatches events
- Each API context has its own outbox processing

The append-only journal ("historique tracé") is materialized through these domain
events: every adjustment to a `TimeSlot`, `Task`, or `Engagement` is an event
(who, what, when), never an overwritable state.

---

## Testing Rules

### Test-Driven Development (TDD)

- **RED → GREEN + CLEAN CODE** cycle (AI writes clean code directly)
- Tests drive ALL design decisions
- **NEVER** write production code before the test
- **NEVER** add defensive code unless a test demands it

Use the `/tdd` command to drive a feature through the RED/GREEN state machine.

### Unit Tests (< 10ms per test)

- **Sociable tests**: real domain objects, fake infrastructure
- Test through use cases (application services), not aggregates directly
- **NO** mocking frameworks (Moq, NSubstitute) — hand-written fakes only
- Test naming: `Should_[Outcome]_When_[Condition]`
- **NO** `// Given`, `// When`, `// Then`, `// Arrange`, `// Act`, `// Assert`
  comments — use blank lines to separate the three sections visually
- Assert on snapshots, not on domain object properties directly
- Repository fakes **MUST** use snapshot roundtrip

### Integration Tests

- Target: secondary adapter implementations (repositories, external services)
- Use Testcontainers (PostgreSQL, RabbitMQ, Redis)
- Validate snapshot roundtrip with real database
- Located in `tests/` directory

### E2E Tests

- Target: full HTTP stack via `WebApplicationFactory`
- **NO** domain imports in test files — HTTP only
- Black-box validation through status codes and JSON responses
- Located in `tests/` directory

### Architecture Tests

- **Mandatory** — enforce layering, naming, DDD conventions
- Use NetArchTest.Rules
- Located in `tests/FamilyOs.ArchitectureTest/`

### Mutation Testing

- Stryker.NET with 80% high / 60% low / 50% break thresholds
- Excludes: tests, migrations, ToString/GetHashCode/Equals

### Quality Bar (Mandatory, non-negotiable)

La qualité prime sur tout le reste. Le temps de calcul ou la longueur de la
session ne sont **jamais** une raison pour livrer en dessous de ce seuil.

- **Chaque bounded context** (Domain *et* Application) doit atteindre **≥ 90 % de
  couverture de code** et **90–95 % de score de mutation**. Pas d'exception
  « partielle » : un BC laissé à 65 % est une régression à finir dans la même
  session, pas un acquis.
- **On ne raisonne pas en budget.** On ne clôt pas un BC « parce que c'est long ».
  On le finit.
- **Les seuls survivants tolérés** sont les mutants prouvablement **équivalents**
  (ex. `ArgumentNullException.ThrowIfNull` sur un chemin où un `null` lèverait de
  toute façon, garde rendue redondante par une validation suivante,
  `ThrowIfCancellationRequested`). Chaque survivant toléré doit être justifiable en
  une phrase.
- **Préférence sociable** : couvrir la logique atteignable via les use cases avec
  des tests parlant métier. Les tests VO/aggregate directs sont réservés aux
  invariants de frontière.
- **Décisions de scope** (exclure de `stryker-config.json`, supprimer une garde
  défensive non justifiée) sont permises quand elles sont documentées — jamais
  pour gonfler artificiellement le score.

---

## Code Style

### Collection Expressions (C# 12+)

Use the collection expression syntax `[...]` for any collection initialization.
The compiler picks the optimal allocation (array, list, span, immutable, etc.)
based on the target type.

Enforced as **build error** via `IDE0300–IDE0306` (see `.editorconfig`) and
`EnforceCodeStyleInBuild=true` (see `Directory.Build.props`).

**Forbidden:**

```csharp
var items = source.Where(x => x.IsActive).ToList();
var ids   = source.Select(x => x.Id).ToArray();
var empty = Array.Empty<string>();
var list  = new List<int> { 1, 2, 3 };
var imm   = ImmutableArray.Create(a, b, c);
```

**Required:**

```csharp
List<Item>        items = [.. source.Where(x => x.IsActive)];
Guid[]            ids   = [.. source.Select(x => x.Id)];
string[]          empty = [];
List<int>         list  = [1, 2, 3];
ImmutableArray<T> imm   = [a, b, c];
```

The target type **must be explicit** (variable declaration, parameter, return
type) — `[...]` does not infer a type on its own.

**Exception:** keep `.ToList()` / `.ToArray()` when the materialization itself is
the meaningful operation (e.g. forcing enumeration of an `IQueryable` before the
`DbContext` is disposed). In that case, add a one-line comment explaining *why*.

---

## Naming Conventions

| Type | Pattern | Example |
|------|---------|---------|
| Use Case | `{Action}{Entity}UseCase` | `ProjectTimeSlotUseCase` |
| Command | `{Action}{Entity}Command` | `AdjustTimeSlotCommand` |
| Query | `Get{Entity}Query` | `GetPersonAgendaQuery` |
| Repository Interface | `I{Entity}Repository` | `IEngagementRepository` |
| Repository Impl | `EfCore{Entity}Repository` | `EfCoreEngagementRepository` |
| Domain Event | `{Entity}{Action}Event` | `TimeSlotAdjustedEvent` |
| Domain Exception | `{Context}Exception` | `EngagementAlreadyEndedException` |
| Value Object ID | `{Entity}Id` | `EngagementId` |
| Persistence Entity | `{Entity}Entity` | `EngagementEntity` |
| EF Configuration | `{Entity}EntityConfiguration` | `EngagementEntityConfiguration` |
| Test Class | `{UseCase}Tests` | `AdjustTimeSlotUseCaseTests` |

---

## Core Domain Model

The v0 domain (see `docs/product-brief.md` §7):

- `Person` — identité unique, multi-cercles.
- `Circle` — cercle (foyer, famille, intervenants…) ; porte fuseau horaire et
  langue par défaut.
- `Membership` — n-à-n `Person` ↔ `Circle` (appartenance : conjoint, enfant, proche).
- `Scope` — visibilité/édition d'une ressource : liste de personnes et/ou cercles,
  **par ressource**.
- `Engagement` — relation intervenant (cercle, personne, activité, taux, devise,
  récurrence). **Rattachement temporaire**, distinct d'un `Membership` : il n'ouvre
  que le scope de sa relation, et peut se terminer sans effacer l'histoire.
- `TimeSlot` — créneau (propriétaire ou engagement, dates, statut :
  prévu/réalisé/ajusté/annulé).
- `Task` — tâche assignable : intitulé, assigné, horaire ou échéance, lieu
  optionnel, statut (à faire/fait), récurrence optionnelle, lien optionnel vers une
  `List`.
- `Document`, `Note`, `List`, `Deadline` — ressources des modules 5-8, toutes
  portées par le même mécanisme de `Scope`.
- `MonthlyStatement` — récap mensuel d'un engagement, recalculable, consultable,
  exportable.

**Règles structurantes (invariants de plateforme) :**

- Toute modification est un **événement métier** (journal append-only via l'outbox).
- La visibilité se résout au niveau **(ressource × lien)**, jamais au niveau compte.
- Les faits d'une relation (créneaux, récaps) sont **co-détenus** : chaque partie
  conserve un accès en lecture permanent à sa propre histoire, même après la fin du
  rattachement. Aucune partie ne peut retirer à l'autre sa projection.
- Tout ce qui porte un horaire (`TimeSlot`, `Task`, rappel de `Deadline`) se
  **projette** dans l'agenda des personnes de son scope — un seul mécanisme de
  projection pour toute la plateforme.
- Le socle v0 implémente le scoping strictement nécessaire aux modules 1-3 ; les
  abstractions générales s'extraient quand les modules 4-6 arrivent, pas avant.

---

## Project Structure (target)

```
Familly-OS/
├── .claude/                          # AI-assisted development config (skills, commands, hooks)
├── docs/
│   ├── product-brief.md              # Vision produit
│   └── architecture.md               # Vision → bounded contexts + séquencement
├── src/
│   ├── Aspire/
│   │   ├── FamilyOs.AppHost/         # Aspire orchestration
│   │   └── FamilyOs.ServiceDefaults/ # OpenTelemetry, health checks
│   ├── Kernel.Shared/                # DDD building blocks (SharedKernel)
│   ├── Api/                          # Primary adapters (ASP.NET Core)
│   ├── Identity/                     # Personnes, auth (BC)
│   ├── Circles/                      # Cercles, memberships, scopes (socle de partage)
│   ├── Scheduling/                   # Agenda + plannings partagés scopés (BC)
│   ├── Engagements/                  # Intervenants du foyer (BC)
│   ├── Tasks/  Documents/  Deadlines/  Notes/  Directory/  Expenses/   # v1+
│   ├── Providers/                    # Email / SMS / export providers
│   ├── Test.Shared/                  # Shared test utilities
│   └── Web/                          # React frontends (Vite) + shared libs (@familyos/*)
├── tests/
│   ├── FamilyOs.ArchitectureTest/    # NetArchTest rules
│   └── *.E2E.Tests/                  # API E2E (WebApplicationFactory)
├── CLAUDE.md                         # This file
├── Directory.Build.props
├── Directory.Packages.props
├── stryker-config.json
└── FamilyOs.slnx                     # Main solution
```

---

## Technology Stack

- **.NET 10.0** with C# 14
- **ASP.NET Core** for APIs
- **EF Core 10** with PostgreSQL (Npgsql)
- **RabbitMQ** for event bus (Outbox pattern)
- **.NET Aspire** for orchestration
- **xUnit** + **FluentAssertions** for testing
- **NetArchTest.Rules** for architecture tests
- **Stryker.NET** for mutation testing
- **Testcontainers** for integration tests
- **React** + **Vite** for frontends
- **turbo** + **npm workspaces** for the JS monorepo

The remote-session `.claude/hooks/session-start.sh` hook installs the .NET 10 SDK
so `dotnet build` / `dotnet test` work out of the box (see `.claude/hooks/README.md`
for the required network allowlist).

---

## Global Package Management

All NuGet package versions are centralized in `Directory.Packages.props`.
Individual `.csproj` files reference packages without version numbers.

---

## Error Handling

- Domain errors use `Result<T>` / `Result` pattern with `TranslationKey`
- **NEVER** throw exceptions for business rule violations
- Exceptions are reserved for programming errors and infrastructure failures
- Each BC defines its own error constants in `{BC}.Domain/Errors/`

---

## Cross-Cutting Concerns

- **Localization**: `TranslationKey` + `ITranslationProvider` for i18n
- **Date/Time**: Always inject `ICurrentDateTimeProvider`, never use `DateTime.Now`.
  Store UTC; render in the viewer's timezone.
- **Mediator**: Custom lightweight mediator (no MediatR dependency)
- **ACL**: Each BC has its own ID value objects for cross-BC references
