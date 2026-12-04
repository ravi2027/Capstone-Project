using Festora.Api.DTOs;
using Festora.Api.Extensions;
using Festora.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Festora.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "SuperAdmin")]
public class UsersController : ControllerBase
{
    private readonly IUserService _userService;

    public UsersController(IUserService userService)
    {
        _userService = userService;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<UserManagementDto>>> GetAllUsers()
    {
        var users = await _userService.GetAllUsersAsync();
        return Ok(users);
    }

    [HttpPatch("{id:int}/role")]
    public async Task<ActionResult<UserManagementDto>> UpdateUserRole(int id, [FromBody] UpdateUserRoleRequest request)
    {
        var updated = await _userService.UpdateUserRoleAsync(id, request.Role, User.GetUserId());
        return Ok(updated);
    }

    [HttpPatch("{id:int}/status")]
    public async Task<ActionResult<UserManagementDto>> UpdateUserStatus(int id, [FromBody] UpdateUserStatusRequest request)
    {
        var updated = await _userService.UpdateUserStatusAsync(id, request.IsActive, User.GetUserId());
        return Ok(updated);
    }
}
