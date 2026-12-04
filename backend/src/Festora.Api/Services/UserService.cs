using Festora.Api.Data;
using Festora.Api.DTOs;
using Festora.Api.Entities;
using Festora.Api.Exceptions;
using Microsoft.EntityFrameworkCore;

namespace Festora.Api.Services;

public class UserService : IUserService
{
    private readonly AppDbContext _db;

    public UserService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<IReadOnlyList<UserManagementDto>> GetAllUsersAsync()
    {
        return await _db.Users
            .AsNoTracking()
            .OrderBy(u => u.FullName)
            .Select(u => new UserManagementDto(
                u.Id,
                u.FullName,
                u.Email,
                u.Role.ToString(),
                u.IsActive,
                u.CreatedAtUtc))
            .ToListAsync();
    }

    public async Task<UserManagementDto> UpdateUserRoleAsync(int targetUserId, UserRole newRole, int actingAdminId)
    {
        if (targetUserId == actingAdminId && newRole != UserRole.SuperAdmin)
        {
            throw new BadRequestException("You cannot demote your own Super Admin account.");
        }

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == targetUserId)
            ?? throw new NotFoundException($"User with ID {targetUserId} was not found.");

        user.Role = newRole;
        await _db.SaveChangesAsync();

        return ToDto(user);
    }

    public async Task<UserManagementDto> UpdateUserStatusAsync(int targetUserId, bool isActive, int actingAdminId)
    {
        if (targetUserId == actingAdminId && !isActive)
        {
            throw new BadRequestException("You cannot deactivate your own account.");
        }

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == targetUserId)
            ?? throw new NotFoundException($"User with ID {targetUserId} was not found.");

        user.IsActive = isActive;
        await _db.SaveChangesAsync();

        return ToDto(user);
    }

    private static UserManagementDto ToDto(User user) =>
        new(user.Id, user.FullName, user.Email, user.Role.ToString(), user.IsActive, user.CreatedAtUtc);
}
