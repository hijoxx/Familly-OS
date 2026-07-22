---
name: transactional-email
description: FamilyOs's transactional-email standard — outbox-backed delivery, i18n templates via ITranslationProvider, HTML+text rendering, attachments, dev fallback, idempotence, anti-patterns. Covers IEmailSender (generic) vs IIdentityEmailSender (BC-specific), the ResendProvider adapter, the TranslatedIdentityEmailSender pipeline, and the failure modes a transactional-email path is prone to (silent attachment drop, fire-and-forget delivery, unvalidated API key). Use when adding a new transactional email, a new email type to a BC, or auditing the email path of any flow that locks/unlocks an account.
---

# Skill: Transactional email (FamilyOs)

**Focus:** every email FamilyOs sends — circle invitation, verification, password reset, suspicious-login alert, MFA enabled/disabled, recovery codes regenerated, sessions revoked — must reach the user **deterministically**, in the **user's locale**, with **observable failure**. The path must be correct in shape *and* resilient: idempotent, attachment-honest, tested. This skill is that standard.

Three P0 failure modes this skill exists to prevent: attachments declared but ignored, send is fire-and-forget (no outbox, no retry), no API-key validation at startup.

---

## The 10 hard rules (refuse on sight)

1. **The use case never calls `IEmailSender` directly.** It raises a domain event (`EmailVerificationRequested`, `PasswordResetRequested`, etc.). A handler does the send. This decouples the side effect from the transaction and lets the outbox retry.
2. **Send goes through the Outbox.** Either the domain event is itself an outbox message (the domain-event-as-outbox-message shape), or an `IEmailDeliveryQueue` port persists a queued send and a background processor delivers it. Either way: **no inline `await sender.SendAsync(...)` from a request handler.**
3. **Subject and body are translation keys**, never literals. `IdentityEmailKeys.EmailVerification.Subject` → resolved via `ITranslationProvider.Translate(key, placeholders, culture)`.
4. **The user's locale is captured at the event source**, not at the send. (Account creation captured the locale; the email handler reads from the user aggregate.)
5. **Every contract field of `Email` is honoured by the adapter.** The classic silent contract violation: `EmailAttachment` declared on `Email`, ignored by `ResendEmailSender`. P0 — see the `secondary-adapter-pattern` contract-honesty rule.
6. **`From` / `ReplyTo` come from `IdentityEmailOptions` (or BC-specific options)**, not the use case. Branding lives at the boundary.
7. **HTML rendering goes through `IEmailTemplateRenderer`.** `DefaultHtmlEmailTemplateRenderer` exists; use it. Never concatenate HTML by hand in the adapter or the handler.
8. **There is always a plain-text alternative.** `email.PlainTextContent` is never null. Some clients (terminal MUAs, security scanners) render text only.
9. **API key validated at startup via `ValidateOnStart`.** If `Resend:ApiKey` is missing, the app fails to start, not at first send.
10. **Dev fallback is explicit.** `LoggingEmailSender` is the dev binding; `ResendEmailSender` is the prod binding. The choice is at composition root (`Program.cs`), not by environment variable lookup inside the adapter.

---

## The flow (canonical)

```
[ UseCase ]
    │  e.g. RegisterUser succeeds
    │  RaiseDomainEvent(new EmailVerificationRequested(userId, locale))
    ▼
[ IOutboxUnitOfWork.SaveChangesAsync ]   ← see outbox-pattern skill
    │  one tx: user row + outbox row
    ▼
[ OutboxProcessor ]   ← background
    ▼
[ SendEmailVerificationHandler : IEventHandler<EmailVerificationRequested> ]
    │  resolves the user's email address + locale + verification token
    ▼
[ IIdentityEmailSender.SendEmailVerificationAsync(to, token, ct) ]
    │  BC-specific port; assembles subject + body keys + placeholders
    ▼
[ TranslatedIdentityEmailSender ]
    │  composes IEmailSender + ITranslationProvider + IEmailTemplateRenderer
    │  builds Email { Subject, PlainTextContent, HtmlContent, Attachments }
    ▼
[ IEmailSender (generic, in Kernel.Shared) ]
    ├── ResendEmailSender  (prod)
    └── LoggingEmailSender (dev)
    ▼
[ Resend API ]
```

---

## Files in this repo

| Layer | File |
|---|---|
| Generic port | `src/Kernel.Shared/Providers/Email/IEmailSender.cs` |
| Generic contract | `src/Kernel.Shared/.../Email/Email.cs` (`Email`, `EmailAttachment`) |
| Send settings | `src/Kernel.Shared/.../Email/EmailSettings.cs` |
| Template renderer port | `src/Kernel.Shared/.../Email/IEmailTemplateRenderer.cs` |
| Default HTML renderer | `src/Kernel.Shared/.../Email/DefaultHtmlEmailTemplateRenderer.cs` |
| Dev fallback adapter | `src/Kernel.Shared/.../Email/LoggingEmailSender.cs` |
| Resend adapter | `src/Providers/ResendProvider/ResendEmailSender.cs` |
| Resend DI | `src/Providers/ResendProvider/ResendServiceCollectionExtensions.cs` |
| Resend options | `src/Providers/ResendProvider/ResendOptions.cs` |
| BC-specific port (Identity) | `src/Identity/Identity.Application/Ports/IIdentityEmailSender.cs` |
| BC-specific adapter (Identity) | `src/Identity/Identity.Infrastructure/Email/TranslatedIdentityEmailSender.cs` |
| BC-specific options | `src/Identity/Identity.Infrastructure/Email/IdentityEmailOptions.cs` |
| Translation keys (Identity) | `src/Identity/Identity.Domain/Errors/IdentityEmailKeys.cs` |
| Domain events triggering email | `src/Identity/Identity.Domain/Events/*Event.cs` |
| Event handler | `src/Identity/Identity.Application/EventHandlers/SendEmailVerificationHandler.cs` |
| Fake (Identity tests) | `src/Identity/Identity.Application.UnitTests/TestFixtures/FakeIdentityEmailSender.cs` |

---

## The audit checklist (per email type)

When you add or modify a transactional email:

1. **Is the trigger a domain event?** Never `await sender.Send(...)` from a request handler or use case.
2. **Does the event carry just enough to reconstruct the send?** Typically `(userId, locale, token)` — no PII the handler can re-fetch.
3. **Does the handler resolve the user's address from the aggregate?** Not from the request context.
4. **Are subject + body translation keys defined in `{BC}EmailKeys.cs`?** Not literals.
5. **Are placeholders typed?** A `IReadOnlyDictionary<string, object>` is fine but every key/value pair must be documented in the translation file.
6. **Does the BC-specific sender (e.g. `TranslatedIdentityEmailSender`) compose `ITranslationProvider` + `IEmailTemplateRenderer` + `IEmailSender`?** Same shape across BCs.
7. **Is the security footer added for security-sensitive emails (`SendWithFooter` helper)?** Required for: password reset, password changed, suspicious login, MFA on/off, recovery codes regen, all-sessions revoked.
8. **Is there a unit test on the handler asserting the fake sender received the expected call?**
9. **Is there a unit test on the BC sender asserting the right `TranslationKey` was used?**
10. **Is the email type covered in the `FakeIdentityEmailSender` (or the BC's equivalent fake) recording?**

### Severity

- **P0**: a security-sensitive email (password reset, MFA disable, all-sessions-revoke) sent in-line and silently dropped on Resend 5xx → user locked out.
- **P0**: contract-field drop (the `EmailAttachment` bug). Fix immediately.
- **P0**: literal subject/body in the handler. Breaks i18n.
- **P1**: missing security footer on a security-sensitive email.
- **P1**: no plain-text alternative (HTML-only).
- **P2**: missing fake recording for the new email type.

---

## Anti-patterns

1. **Send from inside the use case transaction.** If SMTP times out, the transaction rolls back the user creation. Or, worse, succeeds the user creation and never sends the email.
2. **Concatenate translations.** `"Welcome " + userName + "!"` instead of `Translate(WelcomeKey, new { name = userName })`. Breaks any locale where the noun comes first.
3. **Pass the language through HTTP headers and re-read it in the handler.** The HTTP request is long gone by the time the handler runs. Capture locale on the aggregate.
4. **Send the token in the URL fragment "for security".** Email-client URL handlers don't reliably preserve fragments. Use a path or query.
5. **Inline the entire HTML template as a `@"..."` string in the handler.** Renderer + template files exist for a reason.
6. **Skip the security footer on "low-risk" emails.** Anything that affects account state is high-risk by default. Welcome emails are the only exception.
7. **Different `From` address per email type.** Confuses spam filters and breaks reply-to flows. One sender domain per BC.
8. **Catch `Exception` in the handler and `return Task.CompletedTask`.** The outbox needs the throw to retry. Swallowing kills the resilience.
9. **`From: noreply@`.** Use `support@` or `hello@`; users *will* reply, and silence is worse than a "thanks, we got it" auto-responder.
10. **Forget to test localisation.** At least one test per email asserts the right `TranslationKey` is resolved against a non-default locale.

---

## How to add a new transactional email (worked example)

Say we add a "monthly statement ready" email when the Engagements BC finalises a `MonthlyStatement` for an engagement (product-brief §5.4 — the recap is built automatically and both parties consult it).

### Step 1 — domain event

```csharp
// src/Engagements/Engagements.Domain/Events/MonthlyStatementReadyEvent.cs
namespace Engagements.Domain.Events;

public sealed record MonthlyStatementReadyEvent(
    MonthlyStatementId StatementId,
    PersonId RecipientId,
    DateTime OccurredOn) : IDomainEvent;
```

### Step 2 — translation keys

```csharp
// src/Engagements/Engagements.Domain/Errors/StatementEmailKeys.cs
public static class StatementEmailKeys
{
    public static class StatementReady
    {
        public static readonly TranslationKey Subject = new("engagements.email.statement-ready.subject");
        public static readonly TranslationKey Body = new("engagements.email.statement-ready.body");
    }
}
```

Add the strings to whatever the translation store is (resx, json, db).

### Step 3 — BC-specific port + adapter

```csharp
// src/Engagements/Engagements.Application/Ports/IStatementEmailSender.cs
public interface IStatementEmailSender
{
    Task SendStatementReadyAsync(string to, string period, CancellationToken cancellationToken = default);
}

// src/Engagements/Engagements.Infrastructure/Email/TranslatedStatementEmailSender.cs
public sealed class TranslatedStatementEmailSender(
    ITranslationProvider translator,
    IEmailTemplateRenderer renderer,
    IEmailSender emailSender,
    IOptions<StatementEmailOptions> options) : IStatementEmailSender
{
    public Task SendStatementReadyAsync(string to, string period, CancellationToken cancellationToken = default)
    {
        var subject = translator.Translate(StatementEmailKeys.StatementReady.Subject);
        var body = translator.Translate(StatementEmailKeys.StatementReady.Body,
            new Dictionary<string, object> { ["period"] = period });

        return emailSender.SendAsync(
            new EmailSettings
            {
                From = new EmailAddress(options.Value.FromAddress, options.Value.FromName),
                To = [new EmailAddress(to)]
            },
            new Email
            {
                Subject = subject,
                PlainTextContent = body,
                HtmlContent = renderer.RenderHtml(subject, body)
            });
    }
}
```

### Step 4 — handler

```csharp
// src/Engagements/Engagements.Application/EventHandlers/SendMonthlyStatementReadyHandler.cs
public sealed class SendMonthlyStatementReadyHandler(
    IMonthlyStatementRepository repository,
    IPersonContactReader personContact,
    IStatementEmailSender sender) : IEventHandler<MonthlyStatementReadyEvent>
{
    public async Task HandleAsync(MonthlyStatementReadyEvent @event, CancellationToken cancellationToken)
    {
        var statement = await repository.GetAsync(@event.StatementId, cancellationToken);
        var contact = await personContact.GetAsync(@event.RecipientId, cancellationToken);
        await sender.SendStatementReadyAsync(
            contact.Email,
            statement.Period,
            cancellationToken);
    }
}
```

### Step 5 — fake

```csharp
// src/Engagements/Engagements.Application.UnitTests/TestFixtures/FakeStatementEmailSender.cs
public sealed class FakeStatementEmailSender : IStatementEmailSender
{
    public List<(string To, string Period)> StatementReadyEmails { get; } = [];

    public Task SendStatementReadyAsync(string to, string period, CancellationToken cancellationToken = default)
    {
        StatementReadyEmails.Add((to, period));
        return Task.CompletedTask;
    }
}
```

### Step 6 — handler test

```csharp
[Fact]
public async Task Should_send_statement_ready_email_with_period_when_event_raised()
{
    var statement = StatementBuilder.ForPeriod("2026-06");
    var contact = ContactBuilder.With(email: "a@b.test");
    var sender = new FakeStatementEmailSender();
    var handler = new SendMonthlyStatementReadyHandler(
        new FakeStatementRepo(statement), new FakePersonContactReader(contact), sender);

    await handler.HandleAsync(new MonthlyStatementReadyEvent(statement.Id, contact.Id, Clock.Now), default);

    sender.StatementReadyEmails.Should().ContainSingle()
        .Which.Should().Be(("a@b.test", "2026-06"));
}
```

### Step 7 — DI

`Engagements.Infrastructure.DependencyInjection.AddEngagements(...)` registers `TranslatedStatementEmailSender` and binds `StatementEmailOptions`. The handler is auto-discovered by the event dispatcher.

---

## The three fixes to close the common gaps

### Fix 1 — implement `EmailAttachment` in `ResendEmailSender`

```csharp
// src/Providers/ResendProvider/ResendEmailSender.cs
var payload = new
{
    from = Format(settings.From),
    to = settings.To.Select(Format).ToArray(),
    cc = settings.Cc.Count > 0 ? settings.Cc.Select(Format).ToArray() : null,
    bcc = settings.Bcc.Count > 0 ? settings.Bcc.Select(Format).ToArray() : null,
    reply_to = settings.ReplyTo is null ? null : Format(settings.ReplyTo),
    subject = email.Subject,
    html = email.HtmlContent,
    text = email.PlainTextContent,
    attachments = email.Attachments.Count > 0
        ? email.Attachments.Select(a => new
        {
            filename = a.FileName,
            content = Convert.ToBase64String(a.Content),
            content_type = a.ContentType,
            disposition = a.Disposition,
            content_id = a.ContentId
        }).ToArray()
        : null
};
```

Plus one test: `Should_serialize_attachments_as_base64_when_email_has_attachments`.

### Fix 2 — Polly resilience + DLQ (MVP) or dedicated email-outbox (target)

**MVP** — wrap the `ResendEmailSender`'s `HttpClient` in the standard resilience handler:

```csharp
services
    .AddHttpClient<IEmailSender, ResendEmailSender>(...)
    .AddStandardResilienceHandler();
```

On permanent failure (circuit breaker open + retries exhausted), the handler throws → the outbox marks the message with `RecordFailure` → after `MaxRetries` it's dead-lettered. Add an alert on `outbox_dead_letter_count > 0` for email-typed messages.

**Target** — a dedicated `IEmailDeliveryQueue` port: domain events trigger a queue row, a background `EmailDeliveryProcessor` polls and sends. The benefit over the generic outbox is per-email-type retry tuning (welcome emails tolerate 24h delay; password resets do not) and explicit DLQ surfacing in an admin UI.

### Fix 3 — `ValidateOnStart` for `ResendOptions`

```csharp
services
    .AddOptions<ResendOptions>()
    .Bind(configuration.GetSection(ResendOptions.SectionName))
    .Validate(o => !string.IsNullOrWhiteSpace(o.ApiKey), "Resend ApiKey is required")
    .ValidateOnStart();
```

Same for `IdentityEmailOptions.FromAddress`.

---

## Cross-references

- `secondary-adapter-pattern` — generic rules for the Resend / Vonage HTTP adapter shape.
- `outbox-pattern` — the dispatch mechanics behind every email handler.
- `technical-debt-audit` — covers the provider-surface axis.
- `authorization-ux` — security-footer requirements mirror the UX expectations for password-related flows.
