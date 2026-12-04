using System.ComponentModel.DataAnnotations;

namespace Festora.Api.DTOs;

public record CreateEventRequest(
    [Required, MaxLength(150)] string Title,
    [Required, MaxLength(2000)] string Description,
    [Required, MaxLength(60)] string Category,
    [Required, MaxLength(150)] string Venue,
    [Required] DateTime StartDateTimeUtc,
    [Required] DateTime EndDateTimeUtc,
    [Range(1, 50000)] int Capacity,
    bool PublishImmediately = false
);

public record UpdateEventRequest(
    [Required, MaxLength(150)] string Title,
    [Required, MaxLength(2000)] string Description,
    [Required, MaxLength(60)] string Category,
    [Required, MaxLength(150)] string Venue,
    [Required] DateTime StartDateTimeUtc,
    [Required] DateTime EndDateTimeUtc,
    [Range(1, 50000)] int Capacity
);

public record EventResponse(
    int Id,
    string Title,
    string Description,
    string Category,
    string Venue,
    DateTime StartDateTimeUtc,
    DateTime EndDateTimeUtc,
    int Capacity,
    int ConfirmedBookingsCount,
    int RemainingSeats,
    string Status,
    int OrganiserId,
    string OrganiserName,
    DateTime CreatedAtUtc
);

public record EventQueryParameters(
    string? Search,
    string? Category,
    bool UpcomingOnly = true
);
