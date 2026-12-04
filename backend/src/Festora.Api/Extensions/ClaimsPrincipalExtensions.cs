using System.Security.Claims;
using Festora.Api.Entities;
using Festora.Api.Exceptions;

namespace Festora.Api.Extensions;

public static class ClaimsPrincipalExtensions
{
    public static int GetUserId(this ClaimsPrincipal user)
    {
        var rawId = user.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!int.TryParse(rawId, out var userId))
        {
            throw new UnauthorizedAppException("Invalid user token.");
        }
        return userId;
    }

    public static int? TryGetUserId(this ClaimsPrincipal user)
    {
        var rawId = user.FindFirstValue(ClaimTypes.NameIdentifier);
        return int.TryParse(rawId, out var userId) ? userId : null;
    }

    public static UserRole GetUserRole(this ClaimsPrincipal user)
    {
        var rawRole = user.FindFirstValue(ClaimTypes.Role);
        if (!Enum.TryParse<UserRole>(rawRole, out var role))
        {
            throw new UnauthorizedAppException("Invalid role claim in token.");
        }
        return role;
    }

    public static UserRole? TryGetUserRole(this ClaimsPrincipal user)
    {
        var rawRole = user.FindFirstValue(ClaimTypes.Role);
        return Enum.TryParse<UserRole>(rawRole, out var role) ? role : null;
    }
}
