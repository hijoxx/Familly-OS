using FamilyOs.Kernel.Shared.Outbox;

namespace FamilyOs.Kernel.Shared.UnitTests.Outbox;

public sealed class OutboxCleanupTests
{
    private sealed class FixedClock(DateTime utcNow) : ICurrentDateTimeProvider
    {
        public DateTime UtcNow { get; } = utcNow;
        public DateOnly Today => DateOnly.FromDateTime(UtcNow);
    }

    private sealed class FakeOutboxRepository : IOutboxRepository
    {
        public List<OutboxMessage> Messages { get; } = [];

        public Task AddAsync(OutboxMessage message, CancellationToken cancellationToken = default)
        {
            Messages.Add(message);
            return Task.CompletedTask;
        }

        public Task<IReadOnlyList<OutboxMessage>> GetPendingAsync(
            int batchSize = 100,
            int maxRetries = 3,
            CancellationToken cancellationToken = default) =>
            throw new NotImplementedException();

        public Task UpdateAsync(OutboxMessage message, CancellationToken cancellationToken = default) =>
            throw new NotImplementedException();

        public Task<int> DeleteProcessedBeforeAsync(DateTime cutoffUtc, CancellationToken cancellationToken = default)
        {
            var toDelete = Messages
                .Where(m => m.ProcessedAt is not null && m.ProcessedAt < cutoffUtc)
                .ToList();

            foreach (var m in toDelete)
                Messages.Remove(m);

            return Task.FromResult(toDelete.Count);
        }
    }

    private static OutboxMessage ProcessedAt(DateTime processedAt) =>
        OutboxMessage.FromSnapshot(new OutboxMessageSnapshot(
            Id: Guid.NewGuid(),
            EventId: Guid.NewGuid(),
            EventType: "Some.Event, Some.Assembly",
            Payload: "{}",
            CreatedAt: processedAt.AddDays(-1),
            ProcessedAt: processedAt,
            RetryCount: 0,
            LastError: null));

    private static OutboxMessage Unprocessed(DateTime createdAt) =>
        OutboxMessage.FromSnapshot(new OutboxMessageSnapshot(
            Id: Guid.NewGuid(),
            EventId: Guid.NewGuid(),
            EventType: "Some.Event, Some.Assembly",
            Payload: "{}",
            CreatedAt: createdAt,
            ProcessedAt: null,
            RetryCount: 0,
            LastError: null));

    [Fact]
    public async Task Should_DeleteProcessedMessages_When_OlderThanRetention()
    {
        var now = new DateTime(2026, 5, 13, 12, 0, 0, DateTimeKind.Utc);
        var clock = new FixedClock(now);
        var repo = new FakeOutboxRepository();
        repo.Messages.Add(ProcessedAt(now.AddDays(-90)));
        repo.Messages.Add(ProcessedAt(now.AddDays(-61)));

        var cleanup = new OutboxCleanup(repo, clock);

        var deleted = await cleanup.RunAsync(TimeSpan.FromDays(60));

        deleted.Should().Be(2);
        repo.Messages.Should().BeEmpty();
    }

    [Fact]
    public async Task Should_NotDeleteProcessedMessages_When_YoungerThanRetention()
    {
        var now = new DateTime(2026, 5, 13, 12, 0, 0, DateTimeKind.Utc);
        var clock = new FixedClock(now);
        var repo = new FakeOutboxRepository();
        var young = ProcessedAt(now.AddDays(-30));
        repo.Messages.Add(young);

        var cleanup = new OutboxCleanup(repo, clock);

        var deleted = await cleanup.RunAsync(TimeSpan.FromDays(60));

        deleted.Should().Be(0);
        repo.Messages.Should().ContainSingle().Which.Should().BeSameAs(young);
    }

    [Fact]
    public async Task Should_NeverDeleteUnprocessedMessages_EvenWhenOldEnough()
    {
        var now = new DateTime(2026, 5, 13, 12, 0, 0, DateTimeKind.Utc);
        var clock = new FixedClock(now);
        var repo = new FakeOutboxRepository();
        var ancientPending = Unprocessed(now.AddYears(-1));
        repo.Messages.Add(ancientPending);

        var cleanup = new OutboxCleanup(repo, clock);

        var deleted = await cleanup.RunAsync(TimeSpan.FromDays(60));

        deleted.Should().Be(0);
        repo.Messages.Should().ContainSingle().Which.Should().BeSameAs(ancientPending);
    }

    [Fact]
    public async Task Should_DeleteOnlyTheProcessedSubset_When_MixedAges()
    {
        var now = new DateTime(2026, 5, 13, 12, 0, 0, DateTimeKind.Utc);
        var clock = new FixedClock(now);
        var repo = new FakeOutboxRepository();
        var oldProcessed = ProcessedAt(now.AddDays(-90));
        var youngProcessed = ProcessedAt(now.AddDays(-10));
        var oldPending = Unprocessed(now.AddDays(-90));
        repo.Messages.Add(oldProcessed);
        repo.Messages.Add(youngProcessed);
        repo.Messages.Add(oldPending);

        var cleanup = new OutboxCleanup(repo, clock);

        var deleted = await cleanup.RunAsync(TimeSpan.FromDays(60));

        deleted.Should().Be(1);
        repo.Messages.Should().BeEquivalentTo([youngProcessed, oldPending]);
    }
}
