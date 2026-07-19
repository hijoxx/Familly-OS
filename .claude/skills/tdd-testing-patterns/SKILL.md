---
name: tdd-testing-patterns
description: Test patterns, doubles, wishful thinking, and assertions for Clean Architecture
---

# Skill: TDD Testing Patterns

**Focus:** HOW to write tests - patterns, doubles, fixtures, assertions

## Programming by Wishful Thinking

**CORE PRINCIPLE: Write tests AS IF everything exists**

```csharp
[Fact]
public async Task Should_BookRide_When_ValidRequest()
{
    // Write ideal API first - doesn't exist yet!
    var service = new BookRideService();

    var bookingId = await service.BookRideAsync(
        "rider-123",       // Simple types
        "Rue de Rivoli",   // Focus on behavior
        "Champs-Élysées"
    );

    Assert.NotNull(bookingId);
}
// Compilation errors guide what to create next
```

**Process:**
1. Write test with non-existent code
2. Run test → Compilation errors (expected)
3. Create minimal scaffold
4. Run test → Behavioral failure (proper RED)
5. Implement clean solution (GREEN)

## Test Categories

**Unit Tests** (`*/UnitTest/` or `*.UnitTests/`)
- Use cases and domain services
- Custom fakes for repositories
- < 10ms per test

**Integration Tests** (`*/IntegrationTests/`)
- Real infrastructure with testcontainers
- < 100ms per test

**E2E Tests** (`*/E2E.Tests/`)
- Full stack, minimal (1-2 per feature)
- < 5 seconds per test

## Test Naming

**Pattern:** `Should_[Outcome]_When_[Condition]`

`Should_RejectOrder_When_InventoryInsufficient`
`CreateUser` (what behavior?)

## Test Doubles (No Mocking Frameworks)

**Decision tree:**
```
What dependency?
├── Repository → Fake (in-memory)
├── External service → Spy or Fake
├── Domain object → Real object
└── Value object → Real object
```

**Types:**
- **Fake:** Working implementation with shortcuts
- **Spy:** Records calls for verification
- **Stub:** Returns canned responses

**NEVER mock domain objects. Use real objects.**

## Snapshot Pattern (Mandatory)

**Repository fakes MUST use snapshots:**

```csharp
public interface IOrderRepository
{
    Task SaveAsync(Order order, CancellationToken ct = default);
    Task<Order?> GetByIdAsync(OrderId orderId, CancellationToken ct = default);
}

public sealed class FakeOrderRepository : IOrderRepository
{
    private readonly Dictionary<string, Order> _orders = new();
    private readonly List<IDomainEvent> _events = new();

    public Task SaveAsync(Order order, CancellationToken ct = default)
    {
        _orders[order.Id.ToString()] = order;
        foreach (var @event in order.DomainEvents)
        {
            _events.Add(@event);
        }
        order.ClearDomainEvents();
        return Task.CompletedTask;
    }

    public Task<Order?> GetByIdAsync(OrderId orderId, CancellationToken ct = default)
    {
        if (!_orders.TryGetValue(orderId.ToString(), out var order))
        {
            return Task.FromResult<Order?>(null);
        }
        return Task.FromResult<Order?>(Order.FromSnapshot(order.ToSnapshot())); // Returns copy
    }

    public IReadOnlyList<IDomainEvent> CollectedEvents => _events;
}
```

**Why snapshots?**
- Enforces explicit SaveAsync() on the repository in use cases
- Prevents accidental mutations
- Returns copies, not references

## Spy Pattern Example

```csharp
public sealed class SpyEventPublisher : IEventPublisher
{
    private readonly List<IDomainEvent> _events = new();

    public Task PublishAsync(IDomainEvent @event, CancellationToken ct = default)
    {
        _events.Add(@event);
        return Task.CompletedTask;
    }

    public bool WasEventPublished<T>() where T : IDomainEvent
    {
        return _events.Any(e => e is T);
    }

    public IReadOnlyList<IDomainEvent> PublishedEvents => _events;
}
```


## Test Fixtures

**Object Mother Pattern:**
```csharp
public static class OrderMother
{
    public static Order APendingOrder()
    {
        return Order.FromSnapshot(APendingOrderSnapshot());
    }

    public static OrderSnapshot APendingOrderSnapshot()
    {
        return new OrderSnapshot(
            Id: OrderId.Generate(),
            CustomerId: CustomerId.Of("customer-123"),
            Status: OrderStatus.Pending,
            Total: Money.Of(100.0m, Currency.Usd)
        );
    }
}
```

**Builder Pattern:**
```csharp
OrderMother.AnOrder()
    .WithStatus(OrderStatus.Confirmed)
    .WithCustomerId(CustomerId.Of("special"))
    .Build();
```


## Testing with Snapshots Example

```csharp
[Fact]
public async Task Should_RequireExplicitSave_For_Updates()
{
    // Given
    var repository = new FakeOrderRepository();
    var order = OrderMother.APendingOrder();
    await repository.SaveAsync(order);

    // When - Modify retrieved copy
    var retrieved = await repository.GetByIdAsync(order.Id);
    Assert.NotNull(retrieved);
    retrieved.Confirm(); // Modifies copy, not stored version

    // Then - Changes not persisted without SaveAsync()
    var fresh = await repository.GetByIdAsync(order.Id);
    Assert.NotNull(fresh);
    Assert.Equal(OrderStatus.Pending, fresh.ToSnapshot().Status);

    // Must explicitly save
    await repository.SaveAsync(retrieved);
    var saved = await repository.GetByIdAsync(order.Id);
    Assert.NotNull(saved);
    Assert.Equal(OrderStatus.Confirmed, saved.ToSnapshot().Status);
}
```

## Assertions

**MANDATORY: Assert on snapshots, not domain objects**

```csharp
// WRONG - Entity equality might only compare ID
Assert.Equal(expectedOrder, actualOrder);

// CORRECT - Snapshot comparison
Assert.Equal(expectedOrder.ToSnapshot(), actualOrder.ToSnapshot());

// For complex comparisons, compare specific fields
var actualSnapshot = actualOrder.ToSnapshot();
var expectedSnapshot = expectedOrder.ToSnapshot();
Assert.Equal(expectedSnapshot.Status, actualSnapshot.Status);
Assert.Equal(expectedSnapshot.CustomerId, actualSnapshot.CustomerId);
```

**Event verification:**
```csharp
Assert.Single(order.DomainEvents);
Assert.IsType<OrderConfirmed>(order.DomainEvents[0]);

// Or more expressively
var events = order.DomainEvents;
Assert.Single(events);
var confirmedEvent = Assert.IsType<OrderConfirmed>(events[0]);
Assert.Equal(order.Id, confirmedEvent.OrderId);
```


## Anti-Patterns

**Creating code before test:**
```csharp
// WRONG
public class Order  // Created first
{
}

[Fact]
public void TestOrder()  // Test after
{
}

// RIGHT
[Fact]
public void TestOrder()  // Test first
{
    new Order();
}
// Then create Order class
```

**Mocking domain objects:**
```csharp
// WRONG
var order = new Mock<Order>().Object;

// RIGHT
var order = OrderMother.APendingOrder();
```

**Multiple behaviors per test:**
```csharp
// WRONG - Tests 3 behaviors
order.AddItem(item);
order.ApplyDiscount(discount);
order.Confirm();

// RIGHT - One behavior
order.AddItem(item);
Assert.Contains(item, order.Items);
```


## Quick Checklist

- [ ] Test name: `Should_[Outcome]_When_[Condition]`
- [ ] Wishful thinking: Write test first
- [ ] No mocking frameworks (Moq, NSubstitute)
- [ ] No mocking domain objects
- [ ] Assert on snapshots, not domain objects
- [ ] Repository fakes use snapshot pattern
- [ ] Explicit SaveAsync() required for persistence
- [ ] < 10ms per unit test

## Related Skills

- `tdd-core-patterns` — What to test (sociable testing)
- `tdd-cycle` — RED → GREEN + CLEAN CODE process
- `ddd-domain-events` — Event testing patterns
