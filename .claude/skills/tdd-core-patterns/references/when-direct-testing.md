# When direct testing of domain services is justified

The default is testing through use cases. Direct testing of domain services is acceptable in narrow cases.

## When it's justified

### Complex calculations / algorithms

```csharp
public sealed class DistanceCalculatorTests
{
    private readonly DistanceCalculator _calculator = new();

    [Fact]
    public void Should_CalculateDistance_Between_TwoPoints_When_ComplexGeospatialLogic()
    {
        var pickup = Coordinates.Of(48.8566, 2.3522);      // Paris center
        var destination = Coordinates.Of(48.8738, 2.2950); // Champs-Élysées

        var distance = _calculator.CalculateDistance(pickup, destination);

        Assert.True(distance.Kilometers > 0);
        Assert.True(distance.Kilometers < 10);
        Assert.Equal(distance.Kilometers * 1000, distance.Meters);
    }
}
```

Justified because the algorithm itself benefits from focused, isolated specification — exhaustive cases (boundary coordinates, antipodes, same point) are easier to express here than through a use case.

### Cross-aggregate business rules

```csharp
public sealed class PricingServiceTests
{
    [Fact]
    public void Should_ApplySurgePricing_When_HighDemandAndLowSupply()
    {
        // Cross-aggregate calculation with complex business logic
    }
}
```

Justified because the rule spans aggregates and would be awkward to wire through one specific use case.

## When it's NOT justified

### Simple value object validation

```csharp
// AVOID — value object validation tested directly
public sealed class AddressTests
{
    [Fact]
    public void Should_RejectAddress_When_StreetBlank()
    {
        // This behavior should emerge through use case tests.
        // Reduces test maintenance burden.
        // Validates behavior in business context.
    }
}
```

Don't test that `Address.Of(blank, …)` throws. That invariant will be exercised the first time a use case feeds in a blank — and the test failure will be clearer because it'll be at the use case level where the user actually feels the bug.

## Rule of thumb

If the test name reads as a business outcome (`Should_ApplySurgePricing_When_…`), direct testing is probably fine.

If it reads as a technical assertion (`Should_RejectInvalidInput_When_NullPassed`), test through the use case instead.
