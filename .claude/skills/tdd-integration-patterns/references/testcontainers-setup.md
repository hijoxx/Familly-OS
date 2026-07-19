# Testcontainers setup — details

## PostgreSQL container

```csharp
using Testcontainers.PostgreSql;

public abstract class DatabaseTestBase : IAsyncLifetime
{
    private PostgreSqlContainer _container = null!;
    protected AppDbContext DbContext { get; private set; } = null!;

    public async Task InitializeAsync()
    {
        _container = new PostgreSqlBuilder()
            .WithImage("postgres:16")
            .WithDatabase("test_db")
            .WithUsername("test")
            .WithPassword("test")
            .Build();

        await _container.StartAsync();

        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseNpgsql(_container.GetConnectionString())
            .Options;

        DbContext = new AppDbContext(options);
        await DbContext.Database.EnsureCreatedAsync();
    }

    public async Task DisposeAsync()
    {
        await DbContext.DisposeAsync();
        await _container.DisposeAsync();
    }
}
```

## Multiple container types (Redis + RabbitMQ + Postgres)

```csharp
using Testcontainers.Redis;
using Testcontainers.RabbitMq;

public abstract class MultiInfraTestBase : IAsyncLifetime
{
    protected RedisContainer RedisContainer { get; private set; } = null!;
    protected RabbitMqContainer RabbitMqContainer { get; private set; } = null!;

    public async Task InitializeAsync()
    {
        RedisContainer = new RedisBuilder()
            .WithImage("redis:7")
            .Build();

        RabbitMqContainer = new RabbitMqBuilder()
            .WithImage("rabbitmq:3-management")
            .Build();

        await Task.WhenAll(
            RedisContainer.StartAsync(),
            RabbitMqContainer.StartAsync()
        );
    }

    public async Task DisposeAsync()
    {
        await Task.WhenAll(
            RedisContainer.DisposeAsync().AsTask(),
            RabbitMqContainer.DisposeAsync().AsTask()
        );
    }
}
```

Start containers concurrently — they're independent processes; serial start wastes seconds at every test class.

## Container reuse across test classes

For very expensive containers (full database with seed data), share across classes via xUnit `ICollectionFixture<>`:

```csharp
[CollectionDefinition("Postgres")]
public class PostgresCollection : ICollectionFixture<SharedPostgresFixture> { }

[Collection("Postgres")]
public class RideRepositoryTests
{
    public RideRepositoryTests(SharedPostgresFixture fixture) { /* … */ }
}
```

Trade-off: faster suite, but tests can affect each other unless you wrap each in a transaction.
