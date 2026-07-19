---
name: tdd-cycle
description: RED → GREEN + CLEAN CODE cycle mechanics with AI assistance
---

# Skill: TDD Cycle

**Focus:** The mechanics of the TDD cycle itself, not what or how to test.

## The Cycle: RED → GREEN + CLEAN CODE

**Traditional TDD:** RED → GREEN → REFACTOR (humans need baby steps)
**AI-Assisted TDD:** RED → GREEN + CLEAN CODE (AI writes clean code directly)

```
1. RED: Write failing test (behavioral failure, not compilation)
2. GREEN + CLEAN: Implement clean solution with proper patterns
```

**Key insight:** AI doesn't need intermediate "make it work" steps. It can write clean, well-architected code immediately.

## RED Phase Mechanics

### Critical Rule: Behavioral Failure, Not Class/Method Not Found Errors

**Valid RED phase:**
- Test compiles successfully
- Test runs
- Test fails on assertion

**Invalid RED phase:**
- Class not found errors
- Method not found errors

### Wishful Thinking Approach

See `.claude/skills/tdd-testing-patterns/SKILL.md` for comprehensive wishful thinking guide.

**Quick reminder:**
1. Write test calling non-existent classes/methods
2. Run test → Compilation errors (expected)
3. Create minimal scaffold
4. Run test → behavioral failure (proper RED)

### AI Autonomous Execution

**AI executes RED phase without stopping:**
1. Write test → Run test → Compilation errors (expected)
2. Create scaffold → Run test → Behavioral failure
3. Report: "RED complete. Type 'implement' to proceed"
4. STOP and wait

**Violations auto-corrected:**
- Stopping for permission → Continue autonomously
- Treating compilation errors as valid RED → Create scaffold
- Implementing without user command → Reset and wait

## GREEN Phase Mechanics

### AI Writes Clean Code Directly

**After user types "implement":**
- AI transforms simple types → domain objects
- Creates proper DDD patterns immediately
- Implements clean architecture from the start
- No intermediate "hacky" implementation

### Domain Emergence Pattern

**Simple → Rich transformation:**
- String ID → Value Object ID (record or struct)
- String address → Address value object
- Simple function → Use case with repository
- Side effect → Domain event

**Only implement what the test demands:**
- Test doesn't assert events? Don't add them
- Test doesn't check status? Don't create enum
- Test doesn't verify persistence? No repository

## Outside-In Approach

### Start from Use Case

```csharp
// RED: Simple types, wishful thinking
[Fact]
public async Task Should_BookRide_When_Valid()
{
    var useCase = new BookRideUseCase();  // Doesn't exist
    var bookingId = await useCase.ExecuteAsync("rider-123", "pickup", "destination");
    Assert.NotNull(bookingId);
}

// Scaffold: Minimal stub
public class BookRideUseCase
{
    public Task<string?> ExecuteAsync(string rider, string pickup, string dest)
    {
        return Task.FromResult<string?>(null);  // Wrong value - should return booking ID
    }
}

// GREEN: Clean implementation with DDD
public async Task<RideBookingId> ExecuteAsync(string riderId, string pickup, string dest)
{
    var booking = RideBooking.Create(
        RiderId.Of(riderId),
        Address.Parse(pickup),
        Address.Parse(dest)
    );
    await _repository.SaveAsync(booking);
    return booking.Id;
}
```

## Key Anti-Patterns

### Compilation Errors as Valid RED
```csharp
// WRONG: Compilation error is not RED
var result = NonExistent.Method();  // Error: type 'NonExistent' not found

// RIGHT: Behavioral failure is RED
var service = new Service();  // Class exists
var result = service.Method();  // Returns wrong value (null, empty, false)
Assert.NotNull(result);  // Assertion fails on business logic
```

### Implementing Before Test
```csharp
// WRONG: Creating classes first
public class OrderService  // Created before test
{
}

// RIGHT: Test first, let it drive creation
[Fact]
public void Should_CreateOrder()
{
    var service = new OrderService();  // Write this first!
}
// THEN create OrderService class
```

## Quick Checklist

**RED Phase:**
- [ ] Test written with wishful thinking
- [ ] Compilation errors identified
- [ ] Minimal scaffold created
- [ ] Behavioral failure achieved
- [ ] User prompted for "implement"

**GREEN Phase:**
- [ ] Clean code from the start
- [ ] DDD patterns applied
- [ ] Only what test demands
- [ ] No over-implementation

## Remember

**This skill focuses on cycle mechanics only.**

**For other aspects:**
- **What to test:** `.claude/skills/tdd-core-patterns/SKILL.md`
- **How to test:** `.claude/skills/tdd-testing-patterns/SKILL.md`
- **Wishful thinking:** `.claude/skills/tdd-testing-patterns/SKILL.md`
- **Test doubles:** `.claude/skills/tdd-testing-patterns/SKILL.md`

**Core principle:** AI writes clean code directly in GREEN phase. No separate refactor step needed.
