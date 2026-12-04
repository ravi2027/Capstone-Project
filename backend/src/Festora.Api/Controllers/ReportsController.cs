using Festora.Api.DTOs;
using Festora.Api.Extensions;
using Festora.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Festora.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "SuperAdmin,EventOrganiser")]
public class ReportsController : ControllerBase
{
    private readonly IReportService _reportService;

    public ReportsController(IReportService reportService)
    {
        _reportService = reportService;
    }

    [HttpGet("summary")]
    public async Task<ActionResult<ReportSummaryResponse>> GetSummary()
    {
        var summary = await _reportService.GetSummaryAsync(
            User.GetUserId(),
            User.GetUserRole());
        return Ok(summary);
    }
}
