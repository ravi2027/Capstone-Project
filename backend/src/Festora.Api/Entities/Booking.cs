using System.ComponentModel.DataAnnotations;

namespace Festora.Api.Entities;

public class Booking
{
    public int Id { get; set; }

    public int EventId { get; set; }
    public Event Event { get; set; } = null!;

    public int UserId { get; set; }
    public User User { get; set; } = null!;

    [Required, MaxLength(30)]
    public string TicketCode { get; set; } = string.Empty;

    public BookingStatus Status { get; set; } = BookingStatus.Confirmed;

    public DateTime BookedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime? CancelledAtUtc { get; set; }
}
