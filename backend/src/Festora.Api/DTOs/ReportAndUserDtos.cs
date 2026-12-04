using System.ComponentModel.DataAnnotations;
using Festora.Api.Entities;

namespace Festora.Api.DTOs;

public record EventOccupancyDto(
    int EventId,
    string Title,
    string Category,
    string Status,
    DateTime StartDateTimeUtc,
    int Capacity,
    int ConfirmedBookings,
    int CancelledBookings,
    double OccupancyPercentage
);

public record ReportSummaryResponse(
    int TotalEvents,
    int PublishedEvents,
    int DraftEvents,
    int CancelledEvents,
    int TotalConfirmedBookings,
    int TotalCancelledBookings,
    int TotalCapacityAcrossPublished,
    double OverallOccupancyPercentage,
    int? TotalActiveUsers,
    IReadOnlyList<EventOccupancyDto> EventsBreakdown
);

public record UserManagementDto(
    int Id,
    string FullName,
    string Email,
    string Role,
    bool IsActive,
    DateTime CreatedAtUtc
);

public record UpdateUserRoleRequest(
    [Required] UserRole Role
);

public record UpdateUserStatusRequest(
    bool IsActive
);
