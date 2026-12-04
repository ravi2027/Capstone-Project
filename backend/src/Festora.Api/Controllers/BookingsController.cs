using Festora.Api.DTOs;
using Festora.Api.Extensions;
using Festora.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Festora.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BookingsController : ControllerBase
{
    private readonly IBookingService _bookingService;

    public BookingsController(IBookingService bookingService)
    {
        _bookingService = bookingService;
    }

    [HttpPost]
    public async Task<ActionResult<BookingResponse>> CreateBooking([FromBody] CreateBookingRequest request)
    {
        var booking = await _bookingService.CreateBookingAsync(request.EventId, User.GetUserId());
        return CreatedAtAction(nameof(GetMyBookings), booking);
    }

    [HttpPatch("{id:int}/cancel")]
    public async Task<ActionResult<BookingResponse>> CancelBooking(int id)
    {
        var booking = await _bookingService.CancelBookingAsync(
            id,
            User.GetUserId(),
            User.GetUserRole());
        return Ok(booking);
    }

    [HttpGet("my")]
    public async Task<ActionResult<IReadOnlyList<BookingResponse>>> GetMyBookings()
    {
        var bookings = await _bookingService.GetMyBookingsAsync(User.GetUserId());
        return Ok(bookings);
    }
}
