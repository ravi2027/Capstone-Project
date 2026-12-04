namespace Festora.Api.Entities;

public enum UserRole
{
    Participant = 0,
    EventOrganiser = 1,
    SuperAdmin = 2
}

public enum EventStatus
{
    Draft = 0,
    Published = 1,
    Cancelled = 2
}

public enum BookingStatus
{
    Confirmed = 0,
    Cancelled = 1
}
