# Test modes and fixtures

## Mode: `fake` (default)

Fast, isolated, deterministic testing with in-memory adapters.

```csharp
public class BookRideApiTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly WebApplicationFactory<Program> _factory;

    public BookRideApiTests(WebApplicationFactory<Program> factory)
    {
        _factory = factory.WithWebHostBuilder(builder =>
        {
            builder.ConfigureServices(services =>
            {
                services.AddSingleton<IRideRepository, FakeRideRepository>();
                services.AddSingleton<ITripScanner, FakeTripScanner>();
            });
        });
    }
}
```

**Characteristics:**
- In-memory adapters for all secondary ports.
- < 100 ms per test.
- Ideal for rapid TDD cycles.
- Deterministic behavior.

## Mode: `database`

Realistic testing with real infrastructure via testcontainers.

```csharp
public abstract class DatabaseE2ETestBase : IAsyncLifetime
{
    protected PostgreSqlContainer PostgresContainer { get; private set; } = null!;
    protected WebApplicationFactory<Program> Factory { get; private set; } = null!;

    public async Task InitializeAsync()
    {
        PostgresContainer = new PostgreSqlBuilder()
            .WithImage("postgres:16")
            .WithDatabase("test_db")
            .WithUsername("test")
            .WithPassword("test")
            .Build();

        await PostgresContainer.StartAsync();

        Factory = new WebApplicationFactory<Program>()
            .WithWebHostBuilder(builder =>
            {
                builder.ConfigureServices(services =>
                {
                    services.RemoveAll<DbContextOptions<AppDbContext>>();
                    services.AddDbContext<AppDbContext>(options =>
                        options.UseNpgsql(PostgresContainer.GetConnectionString()));
                });
            });
    }

    public async Task DisposeAsync()
    {
        await PostgresContainer.DisposeAsync();
    }
}
```

**Characteristics:**
- Real database with testcontainers.
- Catches integration issues.
- < 5 s per test.
- Useful for pre-deploy validation.

## Mode selection via xUnit collections

```csharp
[CollectionDefinition("E2E Fake")]
public class E2EFakeCollection : ICollectionFixture<FakeWebApplicationFactory> { }

[CollectionDefinition("E2E Database")]
public class E2EDatabaseCollection : ICollectionFixture<DatabaseWebApplicationFactory> { }
```

Run with: `dotnet test --filter "Category=E2EFake"` or `dotnet test --filter "Category=E2EDatabase"`.

## Custom WebApplicationFactory

```csharp
public sealed class CustomWebApplicationFactory : WebApplicationFactory<Program>
{
    public FakeRideRepository RideRepository { get; } = new();
    public SpyEventPublisher EventPublisher { get; } = new();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureServices(services =>
        {
            services.RemoveAll<IRideRepository>();
            services.RemoveAll<IEventPublisher>();

            services.AddSingleton<IRideRepository>(RideRepository);
            services.AddSingleton<IEventPublisher>(EventPublisher);
        });

        builder.UseEnvironment("Testing");
    }
}
```

## Authenticated requests

```csharp
private HttpClient CreateAuthenticatedClient(string token = "valid-test-token")
{
    var client = _factory.CreateClient();
    client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
    return client;
}

private HttpClient CreateRiderClient()
{
    var client = _factory.CreateClient();
    client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", "rider-token");
    client.DefaultRequestHeaders.Add("X-User-Role", "rider");
    return client;
}
```
