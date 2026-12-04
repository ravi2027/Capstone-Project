using System.ComponentModel.DataAnnotations;

namespace Festora.Api.Entities;

public class Event
{
    public int Id { get; set; }

    [Required, MaxLength(150)]
    public string Title { get; set; } = string.Empty;

    [Required, MaxLength(2000)]
    public string Description { get; set; } = string.Empty;

    [Required, MaxLength(60)]
    public string Category { get; set; } = string.Empty;

    [Required, MaxLength(150)]
    public string Venue { get; set; } = string.Empty;

    public DateTime StartDateTimeUtc { get; set; }
    public DateTime EndDateTimeUtc { get; set; }

    [Range(1, 50000)]
    public int Capacity { get; set; }

    public EventStatus Status { get; set; } = EventStatus.Draft;

    public int OrganiserId { get; set; }
    public User Organiser { get; set; } = null!;

    [Timestamp]
    public byte[]? RowVersion { get; set; }

    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAtUtc { get; set; }

    public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
}
