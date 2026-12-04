using Festora.Api.Data;
using Festora.Api.DTOs;
using Festora.Api.Entities;
using Festora.Api.Exceptions;
using Microsoft.EntityFrameworkCore;

namespace Festora.Api.Services;

public class EventService : IEventService
{
    private readonly AppDbContext _db;

    public EventService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<IReadOnlyList<EventResponse>> GetPublishedEventsAsync(EventQueryParameters query)
    {
        var eventsQuery = _db.Events
            .AsNoTracking()
            .Where(e => e.Status == EventStatus.Published);

        if (query.UpcomingOnly)
        {
            var now = DateTime.UtcNow;
            eventsQuery = eventsQuery.Where(e => e.EndDateTimeUtc >= now);
        }

        if (!string.IsNullOrWhiteSpace(query.Category) &&
            !string.Equals(query.Category, "All", StringComparison.OrdinalIgnoreCase))
        {
            var category = query.Category.Trim();
            eventsQuery = eventsQuery.Where(e => e.Category == category);
        }

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.Trim().ToLower();
            eventsQuery = eventsQuery.Where(e =>
                e.Title.ToLower().Contains(term) ||
                e.Venue.ToLower().Contains(term) ||
                e.Description.ToLower().Contains(term));
        }

        return await ProjectEvents(eventsQuery.OrderBy(e => e.StartDateTimeUtc)).ToListAsync();
    }

    public async Task<IReadOnlyList<EventResponse>> GetManagedEventsAsync(int currentUserId, UserRole currentRole)
    {
        var eventsQuery = _db.Events.AsNoTracking();

        if (currentRole != UserRole.SuperAdmin)
        {
            eventsQuery = eventsQuery.Where(e => e.OrganiserId == currentUserId);
        }

        return await ProjectEvents(eventsQuery.OrderByDescending(e => e.CreatedAtUtc)).ToListAsync();
    }

    public async Task<EventResponse> GetEventByIdAsync(int eventId, int? currentUserId, UserRole? currentRole)
    {
        var ev = await ProjectEvents(_db.Events.AsNoTracking().Where(e => e.Id == eventId))
            .FirstOrDefaultAsync();

        if (ev is null)
        {
            throw new NotFoundException($"Event with ID {eventId} was not found.");
        }

        if (ev.Status != EventStatus.Published.ToString())
        {
            var isOwnerOrAdmin = currentRole == UserRole.SuperAdmin ||
                                 (currentUserId.HasValue && ev.OrganiserId == currentUserId.Value);
            if (!isOwnerOrAdmin)
            {
                throw new NotFoundException($"Event with ID {eventId} was not found.");
            }
        }

        return ev;
    }

    public async Task<EventResponse> CreateEventAsync(CreateEventRequest request, int organiserId)
    {
        ValidateEventDates(request.StartDateTimeUtc, request.EndDateTimeUtc);

        var ev = new Event
        {
            Title = request.Title.Trim(),
            Description = request.Description.Trim(),
            Category = request.Category.Trim(),
            Venue = request.Venue.Trim(),
            StartDateTimeUtc = request.StartDateTimeUtc,
            EndDateTimeUtc = request.EndDateTimeUtc,
            Capacity = request.Capacity,
            Status = request.PublishImmediately ? EventStatus.Published : EventStatus.Draft,
            OrganiserId = organiserId
        };

        _db.Events.Add(ev);
        await _db.SaveChangesAsync();

        return await GetEventByIdAsync(ev.Id, organiserId, UserRole.EventOrganiser);
    }

    public async Task<EventResponse> UpdateEventAsync(
        int eventId,
        UpdateEventRequest request,
        int currentUserId,
        UserRole currentRole)
    {
        var ev = await _db.Events.FirstOrDefaultAsync(e => e.Id == eventId)
            ?? throw new NotFoundException($"Event with ID {eventId} was not found.");

        EnsureCanManageEvent(ev, currentUserId, currentRole);

        if (ev.Status == EventStatus.Cancelled)
        {
            throw new BadRequestException("Cancelled events cannot be edited.");
        }

        ValidateEventDates(request.StartDateTimeUtc, request.EndDateTimeUtc);

        var confirmedCount = await _db.Bookings.CountAsync(
            b => b.EventId == eventId && b.Status == BookingStatus.Confirmed);

        if (request.Capacity < confirmedCount)
        {
            throw new BadRequestException(
                $"Capacity cannot be reduced below current confirmed registrations ({confirmedCount}).");
        }

        ev.Title = request.Title.Trim();
        ev.Description = request.Description.Trim();
        ev.Category = request.Category.Trim();
        ev.Venue = request.Venue.Trim();
        ev.StartDateTimeUtc = request.StartDateTimeUtc;
        ev.EndDateTimeUtc = request.EndDateTimeUtc;
        ev.Capacity = request.Capacity;
        ev.UpdatedAtUtc = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return await GetEventByIdAsync(ev.Id, currentUserId, currentRole);
    }

    public async Task<EventResponse> PublishEventAsync(int eventId, int currentUserId, UserRole currentRole)
    {
        var ev = await _db.Events.FirstOrDefaultAsync(e => e.Id == eventId)
            ?? throw new NotFoundException($"Event with ID {eventId} was not found.");

        EnsureCanManageEvent(ev, currentUserId, currentRole);

        if (ev.Status == EventStatus.Cancelled)
        {
            throw new BadRequestException("Cancelled events cannot be published.");
        }

        ev.Status = EventStatus.Published;
        ev.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return await GetEventByIdAsync(ev.Id, currentUserId, currentRole);
    }

    public async Task<EventResponse> CancelEventAsync(int eventId, int currentUserId, UserRole currentRole)
    {
        var ev = await _db.Events.FirstOrDefaultAsync(e => e.Id == eventId)
            ?? throw new NotFoundException($"Event with ID {eventId} was not found.");

        EnsureCanManageEvent(ev, currentUserId, currentRole);

        if (ev.Status == EventStatus.Cancelled)
        {
            throw new BadRequestException("Event is already cancelled.");
        }

        ev.Status = EventStatus.Cancelled;
        ev.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return await GetEventByIdAsync(ev.Id, currentUserId, currentRole);
    }

    private static void ValidateEventDates(DateTime startUtc, DateTime endUtc)
    {
        if (endUtc <= startUtc)
        {
            throw new BadRequestException("End date/time must be after start date/time.");
        }
    }

    private static void EnsureCanManageEvent(Event ev, int currentUserId, UserRole currentRole)
    {
        if (currentRole != UserRole.SuperAdmin && ev.OrganiserId != currentUserId)
        {
            throw new ForbiddenException("You do not have permission to manage this event.");
        }
    }

    private static IQueryable<EventResponse> ProjectEvents(IQueryable<Event> query)
    {
        return query.Select(e => new EventResponse(
            e.Id,
            e.Title,
            e.Description,
            e.Category,
            e.Venue,
            e.StartDateTimeUtc,
            e.EndDateTimeUtc,
            e.Capacity,
            e.Bookings.Count(b => b.Status == BookingStatus.Confirmed),
            Math.Max(0, e.Capacity - e.Bookings.Count(b => b.Status == BookingStatus.Confirmed)),
            e.Status.ToString(),
            e.OrganiserId,
            e.Organiser.FullName,
            e.CreatedAtUtc));
    }
}
