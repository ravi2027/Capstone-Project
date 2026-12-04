using System.ComponentModel.DataAnnotations;

namespace Festora.Api.DTOs;

public record RegisterRequest(
    [Required, MaxLength(100)] string FullName,
    [Required, EmailAddress, MaxLength(150)] string Email,
    [Required, MinLength(6), MaxLength(100)] string Password
);

public record LoginRequest(
    [Required, EmailAddress] string Email,
    [Required] string Password
);

public record UserSummaryDto(
    int Id,
    string FullName,
    string Email,
    string Role
);

public record AuthResponse(
    string Token,
    DateTime ExpiresAtUtc,
    UserSummaryDto User
);
