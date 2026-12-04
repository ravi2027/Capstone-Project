using Festora.Api.Data;
using Festora.Api.DTOs;
using Festora.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace Festora.Api.Services;

public class ReportService : IReportService
{
    private readonly AppDbContext _db;

    public ReportService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<ReportSummaryResponse> GetSummaryAsync(int currentUserId, UserRole currentRole)
    {
        var eventsQuery = _db.Events.AsNoTracking();
        if (currentRole != UserRole.SuperAdmin)
        {
            eventsQuery = eventsQuery.Where(e => e.OrganiserId == currentUserId);
        }

        var eventStats = await eventsQuery
            .Select(e => new
            {
                e.Id,
                e.Title,
                e.Category,
                e.Status,
                e.StartDateTimeUtc,
                e.Capacity,
                Confirmed = e.Bookings.Count(b => b.Status == BookingStatus.Confirmed),
                Cancelled = e.Bookings.Count(b => b.Status == BookingStatus.Cancelled)
            })
            .OrderByDescending(e => e.StartDateTimeUtc)
            .ToListAsync();

        var publishedStats = eventStats.Where(e => e.Status == EventStatus.Published).ToList();
        var totalCapacityPublished = publishedStats.Sum(e => e.Capacity);
        var confirmedInPublished = publishedStats.Sum(e => e.Confirmed);

        var overallOccupancy = totalCapacityPublished > 0
            ? Math.Round((double)confirmedInPublished / totalCapacityPublished * 100, 1)
            : 0.0;

        int? totalActiveUsers = currentRole == UserRole.SuperAdmin
            ? await _db.Users.CountAsync(u => u.IsActive)
            : null;

        var breakdown = eventStats.Select(e => new EventOccupancyDto(
            e.Id,
            e.Title,
            e.Category,
            e.Status.ToString(),
            e.StartDateTimeUtc,
            e.Capacity,
            e.Confirmed,
            e.Cancelled,
            e.Capacity > 0 ? Math.Round((double)e.Confirmed / e.Capacity * 100, 1) : 0.0))
            .ToList();

        return new ReportSummaryResponse(
            TotalEvents: eventStats.Count,
            PublishedEvents: publishedStats.Count,
            DraftEvents: eventStats.Count(e => e.Status == EventStatus.Draft),
            CancelledEvents: eventStats.Count(e => e.Status == EventStatus.Cancelled),
            TotalConfirmedBookings: eventStats.Sum(e => e.Confirmed),
            TotalCancelledBookings: eventStats.Sum(e => e.Cancelled),
            TotalCapacityAcrossPublished: totalCapacityPublished,
            OverallOccupancyPercentage: overallOccupancy,
            TotalActiveUsers: totalActiveUsers,
            EventsBreakdown: breakdown);
    }
}
