using System.Diagnostics.CodeAnalysis;

namespace FamilyOs.Kernel.Shared;

/// <summary>
/// BASE CLASS FOR VALUE OBJECTS (DDD Building Block)
///
/// In Domain-Driven Design, a VALUE OBJECT is an object that:
/// 1. Has NO unique identity - it IS its attributes
/// 2. Is IMMUTABLE - once created, it cannot change
/// 3. Is compared by its ATTRIBUTES, not by identity
/// 4. Can be freely replaced by another instance with the same values
///
/// VALUE OBJECTS vs ENTITIES:
/// - Entity: "I am Person #42" (identity matters)
/// - Value Object: "I am the amount 100 EUR" (attributes matter)
///
/// Examples in this project:
/// - Quarter: Q1, Q2, Q3, Q4 (the quarter number IS the value)
/// - Amount: 50000 cents (the amount IS the value)
///
/// WHY USE VALUE OBJECTS?
/// 1. Type safety: Amount.FromCents(100) vs raw int/decimal
/// 2. Validation: Invalid values are rejected at construction
/// 3. Encapsulation: Business rules live inside the value object
/// 4. Immutability: No accidental state changes
/// 5. Self-documenting: Quarter.Q1 is clearer than the integer 1
///
/// IMPLEMENTATION PATTERN:
/// - Private constructor prevents invalid instances
/// - Static factory methods validate and create instances
/// - GetEqualityComponents() defines which properties determine equality
/// </summary>
[SuppressMessage("Major Code Smell", "S4035:Classes implementing \"IEquatable<T>\" should be sealed",
    Justification = "Abstract DDD base; subclasses inherit structural equality by design.")]
public abstract class ValueObject : IEquatable<ValueObject>
{
    /// <summary>
    /// Returns the components used for equality comparison.
    ///
    /// Override this in derived classes to specify which properties
    /// should be compared when checking equality.
    ///
    /// Example for a Money value object:
    ///   yield return Amount;
    ///   yield return Currency;
    ///
    /// Two Money objects are equal if both Amount AND Currency match.
    /// </summary>
    protected abstract IEnumerable<object?> GetEqualityComponents();

    /// <summary>
    /// ATTRIBUTE-BASED EQUALITY:
    /// Two value objects are equal if ALL their equality components match.
    /// This is the opposite of entities, which compare by identity.
    /// </summary>
    public override bool Equals(object? obj)
    {
        if (obj is null || obj.GetType() != GetType())
            return false;

        return Equals((ValueObject)obj);
    }

    public bool Equals(ValueObject? other)
    {
        if (other is null) return false;
        return GetEqualityComponents().SequenceEqual(other.GetEqualityComponents());
    }

    /// <summary>
    /// Hash code computed from all equality components.
    /// Ensures consistent behavior in hash-based collections.
    /// </summary>
    public override int GetHashCode()
    {
        return GetEqualityComponents()
            .Select(x => x?.GetHashCode() ?? 0)
            .Aggregate((x, y) => x ^ y);
    }

    public static bool operator ==(ValueObject? left, ValueObject? right)
    {
        if (left is null && right is null) return true;
        if (left is null || right is null) return false;
        return left.Equals(right);
    }

    public static bool operator !=(ValueObject? left, ValueObject? right)
    {
        return !(left == right);
    }
}
