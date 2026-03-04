namespace HandymanServices.Domain.Enums;

public enum BookingStatus
{
    Pending,
    ReqPending,
    Schedule,
    Ongoing,
    Reschedule,
    Completed,
    Cancelled
}

public static class BookingStatusExtensions
{
    public static string ToDbString(this BookingStatus status) => status switch
    {
        BookingStatus.ReqPending  => "ReqPending",
        BookingStatus.Schedule    => "Schedule",
        BookingStatus.Ongoing     => "Ongoing",
        BookingStatus.Reschedule  => "Reschedule",
        BookingStatus.Completed   => "Completed",
        BookingStatus.Cancelled   => "Cancelled",
        _                         => "Pending"
    };

    public static BookingStatus FromDbString(string? value) =>
        value?.Trim().ToLower() switch
        {
            "reqpending"  => BookingStatus.ReqPending,
            "schedule"    => BookingStatus.Schedule,
            "ongoing"     => BookingStatus.Ongoing,
            "reschedule"  => BookingStatus.Reschedule,
            "completed"   => BookingStatus.Completed,
            "cancelled"   => BookingStatus.Cancelled,
            _             => BookingStatus.Pending
        };
}
