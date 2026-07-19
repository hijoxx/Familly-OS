---
name: tdd-e2e-patterns
description: E2E testing patterns for ASP.NET Core with HTTP-boundary black-box testing
---

# Skill: TDD E2E Patterns

## Purpose

End-to-End testing patterns for ASP.NET Core applications, emphasizing **HTTP-boundary testing** and **black-box validation**. E2E tests verify the full architecture traversal from HTTP request to response, without directly accessing domain internals.

**Key insight:** E2E tests validate the **complete stack through HTTP**, not individual components. They ensure all layers work together correctly.

---

## Core principle: HTTP boundary only

### Golden rule

```
Tests interact ONLY via HTTP requests/responses.
NO direct import of domain models in tests.
Direct repository access required in tests for assertions only if repositories are "fake" ones.
```

### What this means

| Allowed | Forbidden |
|---|---|
| `await client.PostAsJsonAsync("/api/v1/rides", ...)` | `using RideBookingContext.Domain.Ride;` |
| `Assert.Equal(HttpStatusCode.Created, response.StatusCode)` | `var ride = new Ride(...)` |
| `response.Content.ReadFromJsonAsync<...>()` | `repository.GetByIdAsync(...)` |
| `await client.GetAsync($"/api/v1/rides/{id}")` | `useCase.ExecuteAsync(...)` |

### Architecture traversal

```
Test (WebAppFact) ──HTTP──▶ Controller ──Call──▶ Use Case ──▶ Domain ──▶ Secondary Adapters (Fake or Real)
```

---

## Test modes

| Mode | Adapters | Per-test target | Use when |
|---|---|---|---|
| **fake** (default) | In-memory fakes for all secondary ports | < 100 ms | Rapid TDD cycles; happy path + key errors |
| **database** | Real Postgres/Redis/RabbitMQ via testcontainers | < 5 s | Pre-deploy integration validation |

Selection via xUnit collections; run with `dotnet test --filter "Category=E2EFake"` or `…=E2EDatabase`.

Detail and setup in `references/test-modes-and-fixtures.md`.

---

## Basic test structure

```csharp
public sealed class BookRideApiTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public BookRideApiTests(CustomWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task Should_Return201WithBookingId_When_ValidRequest()
    {
        var request = new
        {
            rider_id = "rider-123",
            pickup_address = "Rue de Rivoli, Paris",
            destination_address = "Champs-Elysees, Paris"
        };

        var response = await _client.PostAsJsonAsync("/api/v1/rides", request);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var content = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.True(content.TryGetProperty("booking_id", out var bookingId));
        Assert.False(string.IsNullOrEmpty(bookingId.GetString()));
    }
}
```

Comment-free Given/When/Then (blank lines separate phases). NO domain imports.

---

## File organization

```
Tests/
  E2E/
    CustomWebApplicationFactory.cs       # Base factory with service overrides
    BookRideApiTests.cs                  # Booking endpoint tests
    CancelRideApiTests.cs                # Cancellation endpoint tests
    GetRideApiTests.cs                   # Retrieval endpoint tests
    AuthenticationTests.cs               # Auth/authz tests
    Database/                            # Database-backed E2E tests
      DatabaseBookRideApiTests.cs
```

Naming: `{Action}{Resource}ApiTests.cs` (e.g. `BookRideApiTests.cs`, `ListRidesApiTests.cs`).

---

## Performance guidelines

| Mode | Target | Notes |
|---|---|---|
| fake | < 100 ms per test | In-memory adapters |
| database | < 5 s per test | Testcontainers overhead |
| Total suite | < 60 s | Minimize E2E count |

**Optimization tips:**
1. **Keep E2E tests minimal** — 1–2 per feature, cover happy path + key error.
2. **Use fake mode for TDD** — switch to database mode for integration validation.
3. **Parallelize** — use xUnit parallel execution.
4. **Class-scoped containers** — start expensive containers once per test class.

---

## Deeper references (read on demand)

| Need | File |
|---|---|
| Test modes (fake / database), `WebApplicationFactory`, container setup, authenticated requests | `references/test-modes-and-fixtures.md` |
| Request patterns (POST/GET/PUT/DELETE, headers, query params) | `references/request-patterns.md` |
| Verification patterns — state via API (preferred), repo inspection (rare), event verification | `references/verification-patterns.md` |
| Anti-patterns — no domain access, no DB assertions, no shared state | `references/anti-patterns.md` |
| RED phase + scaffold examples (wishful thinking, failing test, minimal endpoint) | `references/red-phase-and-scaffold.md` |

---

## Related skills

- `tdd-workflow-engine` — state machine and enforcement rules.
- `tdd-cycle` — RED → GREEN + CLEAN CODE mechanics.
- `tdd-testing-patterns` — test doubles, fixtures, assertions.
- `tdd-core-patterns` — unit testing for hexagon.
- `tdd-integration-patterns` — integration testing for adapters.
