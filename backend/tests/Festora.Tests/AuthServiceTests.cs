using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Festora.Api.DTOs;
using Festora.Api.Entities;
using Festora.Api.Exceptions;
using Festora.Api.Services;
using Xunit;

namespace Festora.Tests;

public class AuthServiceTests
{
    [Fact]
    public async Task RegisterAsync_CreatesParticipantAndReturnsJwtWithRoleClaim()
    {
        using var scope = new TestContextScope();
        var authService = new AuthService(scope.Db, TestContextScope.CreateJwtConfiguration());

        var result = await authService.RegisterAsync(
            new RegisterRequest("Ananya Rao", "ananya@campus.edu", "SecurePass123"));

        Assert.Equal("Participant", result.User.Role);
        Assert.Equal("ananya@campus.edu", result.User.Email);
        Assert.False(string.IsNullOrWhiteSpace(result.Token));

        var jwt = new JwtSecurityTokenHandler().ReadJwtToken(result.Token);
        var roleClaim = jwt.Claims.FirstOrDefault(c => c.Type == ClaimTypes.Role)?.Value;
        Assert.Equal("Participant", roleClaim);
    }

    [Fact]
    public async Task RegisterAsync_ThrowsConflict_WhenEmailAlreadyExists()
    {
        using var scope = new TestContextScope();
        var authService = new AuthService(scope.Db, TestContextScope.CreateJwtConfiguration());

        await authService.RegisterAsync(new RegisterRequest("User One", "dup@campus.edu", "Password123"));

        await Assert.ThrowsAsync<ConflictException>(() =>
            authService.RegisterAsync(new RegisterRequest("User Two", "DUP@campus.edu", "Password123")));
    }

    [Fact]
    public async Task LoginAsync_ThrowsUnauthorized_WhenPasswordIsInvalid()
    {
        using var scope = new TestContextScope();
        var authService = new AuthService(scope.Db, TestContextScope.CreateJwtConfiguration());

        await authService.RegisterAsync(new RegisterRequest("User One", "user@campus.edu", "CorrectPass123"));

        await Assert.ThrowsAsync<UnauthorizedAppException>(() =>
            authService.LoginAsync(new LoginRequest("user@campus.edu", "WrongPass999")));
    }

    [Fact]
    public async Task LoginAsync_ThrowsForbidden_WhenAccountIsDeactivated()
    {
        using var scope = new TestContextScope();
        scope.Db.Users.Add(new User
        {
            FullName = "Blocked User",
            Email = "blocked@campus.edu",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Pass@123"),
            Role = UserRole.Participant,
            IsActive = false
        });
        await scope.Db.SaveChangesAsync();

        var authService = new AuthService(scope.Db, TestContextScope.CreateJwtConfiguration());

        await Assert.ThrowsAsync<ForbiddenException>(() =>
            authService.LoginAsync(new LoginRequest("blocked@campus.edu", "Pass@123")));
    }
}
