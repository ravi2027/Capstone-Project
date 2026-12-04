using Festora.Api.Data;
using Festora.Api.DTOs;
using Festora.Api.Entities;
using Festora.Api.Exceptions;
using Microsoft.EntityFrameworkCore;

namespace Festora.Api.Services;

public class BookingService : IBookingService
{
    private readonly AppDbContext _db;

    public BookingService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<BookingResponse> CreateBookingAsync(int eventId, int userId)
    {
        await using var transaction = await _db.Database.BeginTransactionAsync();

        var ev = await _db.Events.FirstOrDefaultAsync(e => e.Id == eventId)
            ?? throw new NotFoundException($"Event with ID {eventId} was not found.");

        if (ev.Status != EventStatus.Published)
        {
            throw new BadRequestException("Only published events can be booked.");
        }

        if (ev.StartDateTimeUtc <= DateTime.UtcNow)
        {
            throw new BadRequestException("Registration is closed because this event has already started.");
        }

        var alreadyBooked = await _db.Bookings.AnyAsync(
            b => b.EventId == eventId && b.UserId == userId && b.Status == BookingStatus.Confirmed);

        if (alreadyBooked)
        {
            throw new ConflictException("You are already registered for this event.");
        }

        var confirmedCount = await _db.Bookings.CountAsync(
            b => b.EventId == eventId && b.Status == BookingStatus.Confirmed);

        if (confirmedCount >= ev.Capacity)
        {
            throw new ConflictException("This event has reached full capacity.");
        }

        var booking = new Booking
        {
            EventId = eventId,
            UserId = userId,
            TicketCode = GenerateTicketCode(),
            Status = BookingStatus.Confirmed,
            BookedAtUtc = DateTime.UtcNow
        };

        _db.Bookings.Add(booking);
        await _db.SaveChangesAsync();
        await transaction.CommitAsync();

        return new BookingResponse(
            booking.Id,
            ev.Id,
            ev.Title,
            ev.Category,
            ev.Venue,
            ev.StartDateTimeUtc,
            ev.EndDateTimeUtc,
            booking.TicketCode,
            booking.Status.ToString(),
            booking.BookedAtUtc,
            booking.CancelledAtUtc);
    }

    public async Task<BookingResponse> CancelBookingAsync(int bookingId, int currentUserId, UserRole currentRole)
    {
        var booking = await _db.Bookings
            .Include(b => b.Event)
            .FirstOrDefaultAsync(b => b.Id == bookingId)
            ?? throw new NotFoundException($"Booking with ID {bookingId} was not found.");

        if (currentRole != UserRole.SuperAdmin && booking.UserId != currentUserId)
        {
            throw new ForbiddenException("You can only cancel your own bookings.");
        }

        if (booking.Status == BookingStatus.Cancelled)
        {
            throw new BadRequestException("This booking has already been cancelled.");
        }

        if (booking.Event.StartDateTimeUtc <= DateTime.UtcNow)
        {
            throw new BadRequestException("Bookings cannot be cancelled after the event has started.");
        }

        booking.Status = BookingStatus.Cancelled;
        booking.CancelledAtUtc = DateTime.UtcNow;

        await _db.SaveChangesAsync();

        return new BookingResponse(
            booking.Id,
            booking.EventId,
            booking.Event.Title,
            booking.Event.Category,
            booking.Event.Venue,
            booking.Event.StartDateTimeUtc,
            booking.Event.EndDateTimeUtc,
            booking.TicketCode,
            booking.Status.ToString(),
            booking.BookedAtUtc,
            booking.CancelledAtUtc);
    }

    public async Task<IReadOnlyList<BookingResponse>> GetMyBookingsAsync(int userId)
    {
        return await _db.Bookings
            .AsNoTracking()
            .Where(b => b.UserId == userId)
            .OrderByDescending(b => b.BookedAtUtc)
            .Select(b => new BookingResponse(
                b.Id,
                b.EventId,
                b.Event.Title,
                b.Event.Category,
                b.Event.Venue,
                b.Event.StartDateTimeUtc,
                b.Event.EndDateTimeUtc,
                b.TicketCode,
                b.Status.ToString(),
                b.BookedAtUtc,
                b.CancelledAtUtc))
            .ToListAsync();
    }

    public async Task<IReadOnlyList<EventParticipantDto>> GetEventParticipantsAsync(
        int eventId,
        int currentUserId,
        UserRole currentRole)
    {
        var ev = await _db.Events.AsNoTracking().FirstOrDefaultAsync(e => e.Id == eventId)
            ?? throw new NotFoundException($"Event with ID {eventId} was not found.");

        if (currentRole != UserRole.SuperAdmin && ev.OrganiserId != currentUserId)
        {
            throw new ForbiddenException("You do not have permission to view participants for this event.");
        }

        return await _db.Bookings
            .AsNoTracking()
            .Where(b => b.EventId == eventId)
            .OrderBy(b => b.Status)
            .ThenByDescending(b => b.BookedAtUtc)
            .Select(b => new EventParticipantDto(
                b.Id,
                b.UserId,
                b.User.FullName,
                b.User.Email,
                b.TicketCode,
                b.Status.ToString(),
                b.BookedAtUtc,
                b.CancelledAtUtc))
            .ToListAsync();
    }

    private static string GenerateTicketCode()
    {
        var suffix = Guid.NewGuid().ToString("N")[..6].ToUpperInvariant();
        return $"FST-{DateTime.UtcNow:yyyyMMdd}-{suffix}";
    }
}
