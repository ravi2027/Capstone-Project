using Festora.Api.Entities;
using Festora.Api.Exceptions;
using Festora.Api.Services;
using Xunit;

namespace Festora.Tests;

public class BookingServiceTests
{
    private static async Task<(User Organiser, User P1, User P2, Event Ev)> SeedEventAsync(
        TestContextScope scope,
        int capacity = 1,
        EventStatus status = EventStatus.Published)
    {
        var org = new User { FullName = "Org", Email = "org@xyz.com", PasswordHash = "x", Role = UserRole.EventOrganiser };
        var p1 = new User { FullName = "P1", Email = "p1@campus.edu", PasswordHash = "x", Role = UserRole.Participant };
        var p2 = new User { FullName = "P2", Email = "p2@campus.edu", PasswordHash = "x", Role = UserRole.Participant };
        scope.Db.Users.AddRange(org, p1, p2);
        await scope.Db.SaveChangesAsync();

        var ev = new Event
        {
            Title = "AI Bootcamp",
            Description = "Hands-on AI",
            Category = "Workshop",
            Venue = "Lab 101",
            StartDateTimeUtc = DateTime.UtcNow.AddDays(7),
            EndDateTimeUtc = DateTime.UtcNow.AddDays(7).AddHours(3),
            Capacity = capacity,
            Status = status,
            OrganiserId = org.Id
        };
        scope.Db.Events.Add(ev);
        await scope.Db.SaveChangesAsync();

        return (org, p1, p2, ev);
    }

    [Fact]
    public async Task CreateBookingAsync_ThrowsConflict_WhenDuplicateActiveBookingAttempted()
    {
        using var scope = new TestContextScope();
        var (_, p1, _, ev) = await SeedEventAsync(scope, capacity: 10);
        var bookingService = new BookingService(scope.Db);

        var first = await bookingService.CreateBookingAsync(ev.Id, p1.Id);
        Assert.Equal("Confirmed", first.Status);
        Assert.StartsWith("FST-", first.TicketCode);

        await Assert.ThrowsAsync<ConflictException>(() =>
            bookingService.CreateBookingAsync(ev.Id, p1.Id));
    }

    [Fact]
    public async Task CreateBookingAsync_ThrowsConflict_WhenCapacityIsFull()
    {
        using var scope = new TestContextScope();
        var (_, p1, p2, ev) = await SeedEventAsync(scope, capacity: 1);
        var bookingService = new BookingService(scope.Db);

        await bookingService.CreateBookingAsync(ev.Id, p1.Id);

        await Assert.ThrowsAsync<ConflictException>(() =>
            bookingService.CreateBookingAsync(ev.Id, p2.Id));
    }

    [Fact]
    public async Task CancelBookingAsync_FreesSeatForAnotherParticipant_AndAllowsRebooking()
    {
        using var scope = new TestContextScope();
        var (_, p1, p2, ev) = await SeedEventAsync(scope, capacity: 1);
        var bookingService = new BookingService(scope.Db);

        var booking = await bookingService.CreateBookingAsync(ev.Id, p1.Id);
        var cancelled = await bookingService.CancelBookingAsync(booking.Id, p1.Id, UserRole.Participant);

        Assert.Equal("Cancelled", cancelled.Status);
        Assert.NotNull(cancelled.CancelledAtUtc);

        // Now seat is free for p2
        var p2Booking = await bookingService.CreateBookingAsync(ev.Id, p2.Id);
        Assert.Equal("Confirmed", p2Booking.Status);
    }

    [Fact]
    public async Task CreateBookingAsync_ThrowsBadRequest_WhenEventIsDraft()
    {
        using var scope = new TestContextScope();
        var (_, p1, _, ev) = await SeedEventAsync(scope, capacity: 10, status: EventStatus.Draft);
        var bookingService = new BookingService(scope.Db);

        await Assert.ThrowsAsync<BadRequestException>(() =>
            bookingService.CreateBookingAsync(ev.Id, p1.Id));
    }
}
