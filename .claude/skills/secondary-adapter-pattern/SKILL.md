---
name: secondary-adapter-pattern
description: How to add a new secondary adapter (HTTP-bound external service like Resend, Vonage, Google Calendar, OpenWeather, Mapbox) to the FamilyOs codebase. Covers port definition, options binding + ValidateOnStart, HttpClient via IHttpClientFactory, Polly resilience pipeline, fake + recording HttpMessageHandler, integration tests, outbox-backed delivery for mutating calls, and the contract-honesty rule. Use when wrapping any new external HTTP/SMTP/SMS/queue service in src/Providers/ or *.Infrastructure/.
---

# Skill: Secondary-adapter pattern (FamilyOs)

**Focus:** every external service the FamilyOs backend talks to (Resend, Vonage, Google Calendar GraphQL, OpenWeather API, Mapbox, RabbitMQ broker, eventually S3/CDN) goes through a thin **secondary adapter**. The adapter's job is to translate a hexagon-shaped port call into a network call, handle transient failure, and stay observable.

The May 2026 technical-debt audit scored the FamilyOs providers surface **5.5 / 10** — clean hexagonal split, but naive `HttpClient.PostAsJsonAsync(...).EnsureSuccessStatusCode()`, no resilience, no `ValidateOnStart`, no Polly, no tests for Resend/Vonage. This skill is the standard to reach 9.

---

## The 10 hard rules (refuse on sight)

1. **Port lives in `*.Application/Ports/` or `Kernel.Shared/Providers/`**, never in `*.Infrastructure/`. The application depends on the abstraction, not on `HttpClient`.
2. **Adapter is `sealed`.** Concrete classes in `src/Providers/{Vendor}/` or `*.Infrastructure/{Domain}/`.
3. **Options class is `sealed`, contains a `SectionName` constant, and is `ValidateOnStart`.** Missing API keys must fail at boot, not at first call.
4. **`HttpClient` comes via `services.AddHttpClient<TPort, TAdapter>(...)`**, never `new HttpClient()`. Sockets leak otherwise.
5. **A resilience pipeline is attached** (`AddStandardResilienceHandler()` from `Microsoft.Extensions.Http.Resilience` or an explicit `Polly` policy). At minimum: retry 3× exponential + circuit breaker 5/30s.
6. **Mutating calls go through the Outbox**, not in-line. Sending an email, an SMS, or a webhook from a request handler is fire-and-forget — see the email findings.
7. **Every input field of the port's contract is honoured.** If `Email.Attachments` exists on the contract, the adapter must serialise them. Silent contract-field drops are P0 bugs.
8. **A `Fake{Port}` exists in `Test.Shared` or a parallel `UnitTests` project.** All use cases get to test their handler-trigger path without spinning HTTP.
9. **A unit test with a `RecordingHttpMessageHandler` exists**, asserting the URL, headers (especially auth), and payload. No mocking framework.
10. **No secret in the adapter code.** API keys come from `IOptions<TOptions>`, sourced from environment or user-secrets. `appsettings.json` may carry an empty placeholder, never a real key.

---

## The canonical shape

```
src/{Providers,Identity/Identity.Infrastructure}/MyAdapter/
├── MyOptions.cs                    // sealed record, [Required] on critical fields
├── MyServiceCollectionExtensions.cs // AddXxx(services, config) extension
└── MyAdapter.cs                    // sealed class, implements IPort
```

Optional but recommended:

```
src/Providers/MyAdapter.UnitTests/
├── MyAdapterTests.cs                // RecordingHttpMessageHandler + assertions
└── GlobalUsings.cs
```

---

## Worked example — adding `WhateverProvider`

### 1. Port

```csharp
// src/Kernel.Shared/FamilyOs.Kernel.Shared/Providers/Whatever/IWhateverSender.cs
namespace FamilyOs.Kernel.Shared.Providers.Whatever;

public interface IWhateverSender
{
    Task SendAsync(WhateverPayload payload, CancellationToken cancellationToken = default);
}

public sealed record WhateverPayload
{
    public required string To { get; init; }
    public required string Body { get; init; }
    public IReadOnlyList<WhateverAttachment> Attachments { get; init; } = [];
}

public sealed record WhateverAttachment
{
    public required string FileName { get; init; }
    public required byte[] Content { get; init; }
    public required string ContentType { get; init; }
}
```

### 2. Options

```csharp
// src/Providers/WhateverProvider/WhateverOptions.cs
using System.ComponentModel.DataAnnotations;

namespace WhateverProvider;

public sealed class WhateverOptions
{
    public const string SectionName = "Whatever";

    [Required, MinLength(20)]
    public string ApiKey { get; init; } = string.Empty;

    [Url]
    public string BaseUrl { get; init; } = "https://api.whatever.example/";

    [Range(1, 60)]
    public int TimeoutSeconds { get; init; } = 10;
}
```

### 3. Adapter

```csharp
// src/Providers/WhateverProvider/WhateverSender.cs
using System.Net.Http.Json;
using Microsoft.Extensions.Logging;
using FamilyOs.Kernel.Shared.Providers.Whatever;

namespace WhateverProvider;

public sealed class WhateverSender(
    HttpClient httpClient,
    ILogger<WhateverSender> logger) : IWhateverSender
{
    public async Task SendAsync(WhateverPayload payload, CancellationToken cancellationToken = default)
    {
        var body = new
        {
            to = payload.To,
            body = payload.Body,
            attachments = payload.Attachments.Count > 0
                ? payload.Attachments.Select(a => new
                {
                    filename = a.FileName,
                    content = Convert.ToBase64String(a.Content),
                    content_type = a.ContentType
                }).ToArray()
                : null
        };

        using var response = await httpClient.PostAsJsonAsync("send", body, cancellationToken);
        if (!response.IsSuccessStatusCode)
        {
            var errorBody = await response.Content.ReadAsStringAsync(cancellationToken);
            logger.LogError(
                "Whatever send failed. Status={Status} To={To} Body={ErrorBody}",
                (int)response.StatusCode, payload.To, errorBody);
            response.EnsureSuccessStatusCode();  // re-throws — Polly catches & retries
        }
    }
}
```

### 4. DI extension

```csharp
// src/Providers/WhateverProvider/WhateverServiceCollectionExtensions.cs
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Http.Resilience;
using Microsoft.Extensions.Options;
using FamilyOs.Kernel.Shared.Providers.Whatever;

namespace WhateverProvider;

public static class WhateverServiceCollectionExtensions
{
    public static IServiceCollection AddWhateverSender(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services
            .AddOptions<WhateverOptions>()
            .Bind(configuration.GetSection(WhateverOptions.SectionName))
            .ValidateDataAnnotations()
            .ValidateOnStart();

        services
            .AddHttpClient<IWhateverSender, WhateverSender>((sp, client) =>
            {
                var options = sp.GetRequiredService<IOptions<WhateverOptions>>().Value;
                client.BaseAddress = new Uri(options.BaseUrl);
                client.Timeout = TimeSpan.FromSeconds(options.TimeoutSeconds);
                client.DefaultRequestHeaders.Authorization =
                    new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", options.ApiKey);
            })
            .AddStandardResilienceHandler();  // retry + circuit breaker + timeout, sensible defaults

        return services;
    }
}
```

### 5. Recording-handler unit test (no mocking framework)

```csharp
// src/Providers/WhateverProvider.UnitTests/WhateverSenderTests.cs
public sealed class WhateverSenderTests
{
    [Fact]
    public async Task Should_post_payload_with_bearer_header_when_send_called()
    {
        var handler = new RecordingHttpMessageHandler(HttpStatusCode.OK);
        var httpClient = new HttpClient(handler) { BaseAddress = new Uri("https://api.test/") };
        httpClient.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", "test-key");
        var sut = new WhateverSender(httpClient, NullLogger<WhateverSender>.Instance);

        await sut.SendAsync(new WhateverPayload
        {
            To = "user@example.test",
            Body = "hello"
        });

        handler.LastRequest!.RequestUri!.PathAndQuery.Should().Be("/send");
        handler.LastRequest.Headers.Authorization!.Parameter.Should().Be("test-key");
        handler.LastRequestBody.Should().Contain("\"to\":\"user@example.test\"");
    }

    [Fact]
    public async Task Should_serialize_attachments_as_base64_when_present()
    {
        var handler = new RecordingHttpMessageHandler(HttpStatusCode.OK);
        var sut = new WhateverSender(new HttpClient(handler) { BaseAddress = new Uri("https://x/") },
            NullLogger<WhateverSender>.Instance);

        await sut.SendAsync(new WhateverPayload
        {
            To = "a@b",
            Body = "x",
            Attachments = [new WhateverAttachment
            {
                FileName = "f.pdf",
                Content = [0x25, 0x50, 0x44, 0x46],  // %PDF
                ContentType = "application/pdf"
            }]
        });

        handler.LastRequestBody.Should().Contain("\"filename\":\"f.pdf\"");
        handler.LastRequestBody.Should().Contain("\"content\":\"JVBERg==\"");
    }
}

internal sealed class RecordingHttpMessageHandler(HttpStatusCode status) : HttpMessageHandler
{
    public HttpRequestMessage? LastRequest { get; private set; }
    public string? LastRequestBody { get; private set; }

    protected override async Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request, CancellationToken cancellationToken)
    {
        LastRequest = request;
        LastRequestBody = request.Content is null
            ? null
            : await request.Content.ReadAsStringAsync(cancellationToken);
        return new HttpResponseMessage(status);
    }
}
```

### 6. Fake for downstream BC tests

```csharp
// src/Test.Shared/Fakes/FakeWhateverSender.cs
public sealed class FakeWhateverSender : IWhateverSender
{
    public List<WhateverPayload> Sent { get; } = [];

    public Task SendAsync(WhateverPayload payload, CancellationToken cancellationToken = default)
    {
        Sent.Add(payload);
        return Task.CompletedTask;
    }
}
```

---

## When the adapter mutates external state — outbox it

Reads (`GET /timeslots`, `GET /engagements/{id}`) can be in-line. **Writes that produce side-effects the user can observe** (send email, send SMS, charge card, post webhook, push notification) must be **outbox-backed**.

Pattern: the use case raises a domain event (`PasswordResetRequestedEvent`); the outbox persists it transactionally; a background `EmailDeliveryProcessor` picks it up and calls the adapter; only on success does it mark processed.

This is **not** the same as wrapping the adapter in Polly. Polly retries within a single request. The outbox retries across restarts and crashes. **Both are needed.**

See `outbox-pattern` skill for the dispatcher mechanics.

---

## Audit checklist (per adapter)

| # | Check | Pass criterion |
|---|---|---|
| 1 | Port location | `*.Application/Ports/` or `Kernel.Shared/Providers/` |
| 2 | Adapter is `sealed` | `public sealed class XxxAdapter` |
| 3 | Options validated at startup | `AddOptions<>().ValidateDataAnnotations().ValidateOnStart()` |
| 4 | `HttpClient` from factory | `services.AddHttpClient<I, Impl>(...)` |
| 5 | Resilience pipeline | `AddStandardResilienceHandler()` or `AddPollyHandler(...)` |
| 6 | All port-contract fields honoured | grep the adapter for every property of the input record |
| 7 | Unit test with `RecordingHttpMessageHandler` | At least 2: happy path + 1 failure path |
| 8 | Fake implementation | `Fake{Port}` in `Test.Shared` |
| 9 | No `Console.*` | `ILogger<TAdapter>` only |
| 10 | Mutating call outbox-backed | Domain event → outbox → background processor → adapter |

### Severity

- **P0**: contract-field silently dropped (the Resend "attachments" bug).
- **P0**: mutating call not outbox-backed (the Resend "fire-and-forget" bug).
- **P0**: API key in `appsettings.json` (not a placeholder).
- **P1**: no resilience pipeline on an HTTP adapter.
- **P1**: no unit test (the Vonage gap).
- **P2**: no `ValidateOnStart`.

---

## The shared `AddHttpProvider` extension (proposed)

When the codebase has ≥ 5 HTTP adapters with the same DI shape, extract:

```csharp
public static IHttpClientBuilder AddHttpProvider<TOptions, TInterface, TImpl>(
    this IServiceCollection services,
    IConfiguration configuration,
    string sectionName,
    Action<TOptions, HttpClient> configureClient)
    where TOptions : class, IHttpProviderOptions, new()
    where TInterface : class
    where TImpl : class, TInterface
{
    services.AddOptions<TOptions>()
        .Bind(configuration.GetSection(sectionName))
        .ValidateDataAnnotations()
        .ValidateOnStart();

    return services.AddHttpClient<TInterface, TImpl>((sp, c) =>
        {
            var opt = sp.GetRequiredService<IOptions<TOptions>>().Value;
            configureClient(opt, c);
        })
        .AddStandardResilienceHandler();
}
```

Migrating Resend / Vonage / Google Calendar / OpenWeather / Mapbox to this shape collapses each provider's DI extension to ~ 10 LOC.

---

## Anti-patterns

1. **`new HttpClient()` in the adapter.** Socket leak, no factory, no resilience.
2. **`HttpClient.Timeout = TimeSpan.Zero`** (or unspecified, which defaults to 100s — too long for an interactive request).
3. **`response.EnsureSuccessStatusCode()` without logging the response body.** Operators can't diagnose 422s.
4. **`response.Content.ReadAsStringAsync().Result`** (sync-over-async). Deadlocks.
5. **Catching `HttpRequestException`, swallowing, returning a fake "success".** The caller can't tell.
6. **Putting business logic in the adapter.** Translation, routing, fan-out belong in the use case or handler.
7. **Hardcoding the `BaseAddress` in the adapter.** Comes from `Options`.

---

## Pairs with

- `outbox-pattern` — every mutating adapter call is preceded by an outbox dispatch.
- `transactional-email` — the canonical mutating adapter use case.
- `technical-debt-audit` — the May 2026 audit found this layer to be the weakest in the codebase.
- `database-performance-audit` — Polly's circuit breaker shields the database from cascading failures upstream.
