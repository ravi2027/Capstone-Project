using Festora.Api.DTOs;
using Festora.Api.Entities;

namespace Festora.Api.Services;

public interface IAuthService
{
    Task<AuthResponse> RegisterAsync(RegisterRequest request);
    Task<AuthResponse> LoginAsync(LoginRequest request);
}

public interface IEventService
{
    Task<IReadOnlyList<EventResponse>> GetPublishedEventsAsync(EventQueryParameters query);
    Task<IReadOnlyList<EventResponse>> GetManagedEventsAsync(int currentUserId, UserRole currentRole);
    Task<EventResponse> GetEventByIdAsync(int eventId, int? currentUserId, UserRole? currentRole);
    Task<EventResponse> CreateEventAsync(CreateEventRequest request, int organiserId);
    Task<EventResponse> UpdateEventAsync(int eventId, UpdateEventRequest request, int currentUserId, UserRole currentRole);
    Task<EventResponse> PublishEventAsync(int eventId, int currentUserId, UserRole currentRole);
    Task<EventResponse> CancelEventAsync(int eventId, int currentUserId, UserRole currentRole);
}

public interface IBookingService
{
    Task<BookingResponse> CreateBookingAsync(int eventId, int userId);
    Task<BookingResponse> CancelBookingAsync(int bookingId, int currentUserId, UserRole currentRole);
    Task<IReadOnlyList<BookingResponse>> GetMyBookingsAsync(int userId);
    Task<IReadOnlyList<EventParticipantDto>> GetEventParticipantsAsync(int eventId, int currentUserId, UserRole currentRole);
}

public interface IReportService
{
    Task<ReportSummaryResponse> GetSummaryAsync(int currentUserId, UserRole currentRole);
}

public interface IUserService
{
    Task<IReadOnlyList<UserManagementDto>> GetAllUsersAsync();
    Task<UserManagementDto> UpdateUserRoleAsync(int targetUserId, UserRole newRole, int actingAdminId);
    Task<UserManagementDto> UpdateUserStatusAsync(int targetUserId, bool isActive, int actingAdminId);
}
