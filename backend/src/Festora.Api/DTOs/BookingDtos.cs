using System.ComponentModel.DataAnnotations;

namespace Festora.Api.DTOs;

public record CreateBookingRequest(
    [Range(1, int.MaxValue)] int EventId
);

public record BookingResponse(
    int Id,
    int EventId,
    string EventTitle,
    string Category,
    string Venue,
    DateTime StartDateTimeUtc,
    DateTime EndDateTimeUtc,
    string TicketCode,
    string Status,
    DateTime BookedAtUtc,
    DateTime? CancelledAtUtc
);

public record EventParticipantDto(
    int BookingId,
    int UserId,
    string FullName,
    string Email,
    string TicketCode,
    string Status,
    DateTime BookedAtUtc,
    DateTime? CancelledAtUtc
);
