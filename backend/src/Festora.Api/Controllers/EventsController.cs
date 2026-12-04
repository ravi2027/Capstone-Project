using Festora.Api.DTOs;
using Festora.Api.Extensions;
using Festora.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Festora.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EventsController : ControllerBase
{
    private readonly IEventService _eventService;
    private readonly IBookingService _bookingService;

    public EventsController(IEventService eventService, IBookingService bookingService)
    {
        _eventService = eventService;
        _bookingService = bookingService;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<IReadOnlyList<EventResponse>>> GetPublishedEvents(
        [FromQuery] string? search,
        [FromQuery] string? category,
        [FromQuery] bool upcomingOnly = true)
    {
        var events = await _eventService.GetPublishedEventsAsync(
            new EventQueryParameters(search, category, upcomingOnly));
        return Ok(events);
    }

    [HttpGet("manage")]
    [Authorize(Roles = "SuperAdmin,EventOrganiser")]
    public async Task<ActionResult<IReadOnlyList<EventResponse>>> GetManagedEvents()
    {
        var events = await _eventService.GetManagedEventsAsync(
            User.GetUserId(),
            User.GetUserRole());
        return Ok(events);
    }

    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<ActionResult<EventResponse>> GetEventById(int id)
    {
        var ev = await _eventService.GetEventByIdAsync(
            id,
            User.TryGetUserId(),
            User.TryGetUserRole());
        return Ok(ev);
    }

    [HttpPost]
    [Authorize(Roles = "SuperAdmin,EventOrganiser")]
    public async Task<ActionResult<EventResponse>> CreateEvent([FromBody] CreateEventRequest request)
    {
        var created = await _eventService.CreateEventAsync(request, User.GetUserId());
        return CreatedAtAction(nameof(GetEventById), new { id = created.Id }, created);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "SuperAdmin,EventOrganiser")]
    public async Task<ActionResult<EventResponse>> UpdateEvent(int id, [FromBody] UpdateEventRequest request)
    {
        var updated = await _eventService.UpdateEventAsync(
            id,
            request,
            User.GetUserId(),
            User.GetUserRole());
        return Ok(updated);
    }

    [HttpPatch("{id:int}/publish")]
    [Authorize(Roles = "SuperAdmin,EventOrganiser")]
    public async Task<ActionResult<EventResponse>> PublishEvent(int id)
    {
        var published = await _eventService.PublishEventAsync(
            id,
            User.GetUserId(),
            User.GetUserRole());
        return Ok(published);
    }

    [HttpPatch("{id:int}/cancel")]
    [Authorize(Roles = "SuperAdmin,EventOrganiser")]
    public async Task<ActionResult<EventResponse>> CancelEvent(int id)
    {
        var cancelled = await _eventService.CancelEventAsync(
            id,
            User.GetUserId(),
            User.GetUserRole());
        return Ok(cancelled);
    }

    [HttpGet("{id:int}/participants")]
    [Authorize(Roles = "SuperAdmin,EventOrganiser")]
    public async Task<ActionResult<IReadOnlyList<EventParticipantDto>>> GetParticipants(int id)
    {
        var participants = await _bookingService.GetEventParticipantsAsync(
            id,
            User.GetUserId(),
            User.GetUserRole());
        return Ok(participants);
    }
}
