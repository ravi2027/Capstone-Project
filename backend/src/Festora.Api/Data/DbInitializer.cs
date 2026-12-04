using Festora.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace Festora.Api.Data;

public static class DbInitializer
{
    public static async Task SeedAsync(AppDbContext db)
    {
        if (await db.Users.AnyAsync())
        {
            return;
        }

        var admin = new User
        {
            FullName = "Aarav Sharma (Super Admin)",
            Email = "admin@xyzevents.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
            Role = UserRole.SuperAdmin,
            IsActive = true
        };

        var organiser1 = new User
        {
            FullName = "Sneha Verma (Organiser)",
            Email = "organiser@xyzevents.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Organiser@123"),
            Role = UserRole.EventOrganiser,
            IsActive = true
        };

        var organiser2 = new User
        {
            FullName = "Rohan Nair (Cultural Lead)",
            Email = "cultural@xyzevents.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Organiser@123"),
            Role = UserRole.EventOrganiser,
            IsActive = true
        };

        var participant1 = new User
        {
            FullName = "Priya Patel",
            Email = "participant@campus.edu",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Participant@123"),
            Role = UserRole.Participant,
            IsActive = true
        };

        var participant2 = new User
        {
            FullName = "Kabir Mehta",
            Email = "kabir@campus.edu",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Participant@123"),
            Role = UserRole.Participant,
            IsActive = true
        };

        db.Users.AddRange(admin, organiser1, organiser2, participant1, participant2);
        await db.SaveChangesAsync();

        var now = DateTime.UtcNow;

        var events = new List<Event>
        {
            new()
            {
                Title = "AI & Cloud Innovation Hackathon 2026",
                Description = "24-hour campus hackathon focused on cloud-native apps, AI agents, and rapid prototyping with mentors from XYZ Events.",
                Category = "Technical",
                Venue = "Main Auditorium, Block A",
                StartDateTimeUtc = now.AddDays(10),
                EndDateTimeUtc = now.AddDays(11),
                Capacity = 120,
                Status = EventStatus.Published,
                OrganiserId = organiser1.Id
            },
            new()
            {
                Title = "Full-Stack React & .NET Bootcamp",
                Description = "Hands-on engineering workshop covering ASP.NET Core 8 Web API, Entity Framework Core, JWT security, and React + Vite.",
                Category = "Workshop",
                Venue = "Innovation Lab 302",
                StartDateTimeUtc = now.AddDays(14),
                EndDateTimeUtc = now.AddDays(14).AddHours(4),
                Capacity = 2,
                Status = EventStatus.Published,
                OrganiserId = organiser1.Id
            },
            new()
            {
                Title = "Festora Winter Cultural Gala",
                Description = "An evening celebrating music, dance showcases, and student theatre performances across campus.",
                Category = "Cultural",
                Venue = "Open Air Amphitheatre",
                StartDateTimeUtc = now.AddDays(18),
                EndDateTimeUtc = now.AddDays(18).AddHours(4),
                Capacity = 300,
                Status = EventStatus.Published,
                OrganiserId = organiser2.Id
            },
            new()
            {
                Title = "Careers in Embedded & IoT Systems",
                Description = "Interactive seminar with industry engineers discussing hardware-software co-design, Edge AI, and interview readiness.",
                Category = "Seminar",
                Venue = "Seminar Hall B",
                StartDateTimeUtc = now.AddDays(22),
                EndDateTimeUtc = now.AddDays(22).AddHours(2),
                Capacity = 80,
                Status = EventStatus.Published,
                OrganiserId = organiser1.Id
            },
            new()
            {
                Title = "Inter-Department Sports Meet (Draft)",
                Description = "Annual athletics, badminton, and football tournament planning draft.",
                Category = "Sports",
                Venue = "Campus Sports Complex",
                StartDateTimeUtc = now.AddDays(30),
                EndDateTimeUtc = now.AddDays(31),
                Capacity = 200,
                Status = EventStatus.Draft,
                OrganiserId = organiser2.Id
            }
        };

        db.Events.AddRange(events);
        await db.SaveChangesAsync();

        db.Bookings.AddRange(
            new Booking
            {
                EventId = events[0].Id,
                UserId = participant1.Id,
                TicketCode = "FST-SEED-1001",
                Status = BookingStatus.Confirmed,
                BookedAtUtc = now.AddDays(-2)
            },
            new Booking
            {
                EventId = events[1].Id,
                UserId = participant1.Id,
                TicketCode = "FST-SEED-1002",
                Status = BookingStatus.Confirmed,
                BookedAtUtc = now.AddDays(-1)
            },
            new Booking
            {
                EventId = events[1].Id,
                UserId = participant2.Id,
                TicketCode = "FST-SEED-1003",
                Status = BookingStatus.Confirmed,
                BookedAtUtc = now.AddHours(-12)
            }
        );

        await db.SaveChangesAsync();
    }
}
