using Festora.Api.Entities;
using Festora.Api.Services;
using Xunit;

namespace Festora.Tests;

public class ReportServiceTests
{
    [Fact]
    public async Task GetSummaryAsync_ScopesToOrganiserEvents_AndAggregatesAllForAdmin()
    {
        using var scope = new TestContextScope();
        var admin = new User { FullName = "Admin", Email = "admin@xyz.com", PasswordHash = "x", Role = UserRole.SuperAdmin };
        var org1 = new User { FullName = "Org1", Email = "org1@xyz.com", PasswordHash = "x", Role = UserRole.EventOrganiser };
        var org2 = new User { FullName = "Org2", Email = "org2@xyz.com", PasswordHash = "x", Role = UserRole.EventOrganiser };
        var p1 = new User { FullName = "P1", Email = "p1@campus.edu", PasswordHash = "x", Role = UserRole.Participant };
        scope.Db.Users.AddRange(admin, org1, org2, p1);
        await scope.Db.SaveChangesAsync();

        var ev1 = new Event
        {
            Title = "Org1 Tech",
            Description = "D",
            Category = "Technical",
            Venue = "Hall 1",
            StartDateTimeUtc = DateTime.UtcNow.AddDays(5),
            EndDateTimeUtc = DateTime.UtcNow.AddDays(5).AddHours(2),
            Capacity = 10,
            Status = EventStatus.Published,
            OrganiserId = org1.Id
        };
        var ev2 = new Event
        {
            Title = "Org2 Cultural",
            Description = "D",
            Category = "Cultural",
            Venue = "Hall 2",
            StartDateTimeUtc = DateTime.UtcNow.AddDays(6),
            EndDateTimeUtc = DateTime.UtcNow.AddDays(6).AddHours(2),
            Capacity = 20,
            Status = EventStatus.Published,
            OrganiserId = org2.Id
        };
        scope.Db.Events.AddRange(ev1, ev2);
        await scope.Db.SaveChangesAsync();

        scope.Db.Bookings.Add(new Booking
        {
            EventId = ev1.Id,
            UserId = p1.Id,
            TicketCode = "FST-TEST-1",
            Status = BookingStatus.Confirmed
        });
        await scope.Db.SaveChangesAsync();

        var reportService = new ReportService(scope.Db);

        var org1Summary = await reportService.GetSummaryAsync(org1.Id, UserRole.EventOrganiser);
        Assert.Equal(1, org1Summary.TotalEvents);
        Assert.Equal(1, org1Summary.TotalConfirmedBookings);
        Assert.Null(org1Summary.TotalActiveUsers);
        Assert.Equal(10.0, org1Summary.OverallOccupancyPercentage);

        var adminSummary = await reportService.GetSummaryAsync(admin.Id, UserRole.SuperAdmin);
        Assert.Equal(2, adminSummary.TotalEvents);
        Assert.Equal(1, adminSummary.TotalConfirmedBookings);
        Assert.Equal(4, adminSummary.TotalActiveUsers);
    }
}
