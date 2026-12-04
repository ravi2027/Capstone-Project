using Festora.Api.DTOs;
using Festora.Api.Entities;
using Festora.Api.Exceptions;
using Festora.Api.Services;
using Xunit;

namespace Festora.Tests;

public class EventServiceTests
{
    [Fact]
    public async Task UpdateEventAsync_ThrowsForbidden_WhenDifferentOrganiserTriesToEdit()
    {
        using var scope = new TestContextScope();
        var org1 = new User { FullName = "Org 1", Email = "org1@xyz.com", PasswordHash = "x", Role = UserRole.EventOrganiser };
        var org2 = new User { FullName = "Org 2", Email = "org2@xyz.com", PasswordHash = "x", Role = UserRole.EventOrganiser };
        scope.Db.Users.AddRange(org1, org2);
        await scope.Db.SaveChangesAsync();

        var eventService = new EventService(scope.Db);
        var created = await eventService.CreateEventAsync(
            new CreateEventRequest(
                "Cloud Summit",
                "Annual cloud event",
                "Technical",
                "Hall A",
                DateTime.UtcNow.AddDays(5),
                DateTime.UtcNow.AddDays(5).AddHours(3),
                50,
                true),
            org1.Id);

        await Assert.ThrowsAsync<ForbiddenException>(() =>
            eventService.UpdateEventAsync(
                created.Id,
                new UpdateEventRequest(
                    "Hijacked Title",
                    "Updated",
                    "Technical",
                    "Hall A",
                    DateTime.UtcNow.AddDays(5),
                    DateTime.UtcNow.AddDays(5).AddHours(3),
                    50),
                org2.Id,
                UserRole.EventOrganiser));
    }

    [Fact]
    public async Task UpdateEventAsync_ThrowsBadRequest_WhenCapacityReducedBelowConfirmedBookings()
    {
        using var scope = new TestContextScope();
        var org = new User { FullName = "Org", Email = "org@xyz.com", PasswordHash = "x", Role = UserRole.EventOrganiser };
        var p1 = new User { FullName = "P1", Email = "p1@campus.edu", PasswordHash = "x", Role = UserRole.Participant };
        var p2 = new User { FullName = "P2", Email = "p2@campus.edu", PasswordHash = "x", Role = UserRole.Participant };
        scope.Db.Users.AddRange(org, p1, p2);
        await scope.Db.SaveChangesAsync();

        var eventService = new EventService(scope.Db);
        var bookingService = new BookingService(scope.Db);

        var created = await eventService.CreateEventAsync(
            new CreateEventRequest(
                "Workshop",
                "Desc",
                "Workshop",
                "Lab 1",
                DateTime.UtcNow.AddDays(3),
                DateTime.UtcNow.AddDays(3).AddHours(2),
                10,
                true),
            org.Id);

        await bookingService.CreateBookingAsync(created.Id, p1.Id);
        await bookingService.CreateBookingAsync(created.Id, p2.Id);

        await Assert.ThrowsAsync<BadRequestException>(() =>
            eventService.UpdateEventAsync(
                created.Id,
                new UpdateEventRequest(
                    "Workshop",
                    "Desc",
                    "Workshop",
                    "Lab 1",
                    DateTime.UtcNow.AddDays(3),
                    DateTime.UtcNow.AddDays(3).AddHours(2),
                    1),
                org.Id,
                UserRole.EventOrganiser));
    }
}
