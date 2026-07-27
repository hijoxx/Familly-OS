using FamilyOs.Kernel.Shared.Localization;

namespace FamilyOs.Kernel.Shared;

/// <summary>
/// Common surface of Result and Result&lt;T&gt;, used by mediator pipeline behaviors
/// (logging, slow-execution) to inspect outcomes without reflection or dynamic dispatch.
/// </summary>
public interface IResultStatus
{
    bool IsSuccess { get; }
    bool IsFailure { get; }
    TranslationKey? ErrorKey { get; }
}

/// <summary>
/// Generic Result pattern for use case outcomes.
/// Replaces scattered result types with a unified approach.
/// Uses TranslationKey for i18n-ready error messages.
/// </summary>
/// <typeparam name="T">The success value type</typeparam>
public sealed class Result<T> : IResultStatus
{
    public bool IsSuccess { get; }
    public bool IsFailure => !IsSuccess;
    public T? Value { get; }
    public TranslationKey? ErrorKey { get; }

    private Result(bool isSuccess, T? value, TranslationKey? errorKey)
    {
        IsSuccess = isSuccess;
        Value = value;
        ErrorKey = errorKey;
    }

    public static Result<T> Success(T value) => new(true, value, null);
    public static Result<T> Failure(TranslationKey errorKey) => new(false, default, errorKey);

    public TResult Match<TResult>(Func<T, TResult> onSuccess, Func<TranslationKey, TResult> onFailure)
    {
        return IsSuccess ? onSuccess(Value!) : onFailure(ErrorKey!.Value);
    }

    public Result<TNew> Map<TNew>(Func<T, TNew> mapper)
    {
        return IsSuccess
            ? Result<TNew>.Success(mapper(Value!))
            : Result<TNew>.Failure(ErrorKey!.Value);
    }

    public async Task<Result<TNew>> MapAsync<TNew>(Func<T, Task<TNew>> mapper)
    {
        return IsSuccess
            ? Result<TNew>.Success(await mapper(Value!))
            : Result<TNew>.Failure(ErrorKey!.Value);
    }
}

/// <summary>
/// Non-generic Result for operations without return value.
/// Uses TranslationKey for i18n-ready error messages.
/// </summary>
public sealed class Result : IResultStatus
{
    public bool IsSuccess { get; }
    public bool IsFailure => !IsSuccess;
    public TranslationKey? ErrorKey { get; }

    private Result(bool isSuccess, TranslationKey? errorKey)
    {
        IsSuccess = isSuccess;
        ErrorKey = errorKey;
    }

    public static Result Success() => new(true, null);
    public static Result<T> Success<T>(T value) => Result<T>.Success(value);

    public static Result Failure(TranslationKey errorKey) => new(false, errorKey);
    public static Result<T> Failure<T>(TranslationKey errorKey) => Result<T>.Failure(errorKey);

    public TResult Match<TResult>(Func<TResult> onSuccess, Func<TranslationKey, TResult> onFailure)
    {
        return IsSuccess ? onSuccess() : onFailure(ErrorKey!.Value);
    }
}
