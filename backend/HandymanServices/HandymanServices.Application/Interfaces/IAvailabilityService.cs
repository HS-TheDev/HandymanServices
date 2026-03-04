namespace HandymanServices.Application.Interfaces;

public class RequestedSlot
{
    public int DayId { get; set; }
    public int SlotId { get; set; }
}

public class AvailableSlot
{
    public string Date { get; set; } = default!;
    public int DayId { get; set; }
    public int SlotId { get; set; }
}

public class ScheduledDate
{
    public string Date { get; set; } = default!;
    public int DayId { get; set; }
    public int SlotId { get; set; }
    public string Time { get; set; } = default!;
}

public class HandymanAvailabilityResult
{
    public string HandymanId { get; set; } = default!;
    public List<AvailableSlot> AvailableSlots { get; set; } = new();
    public decimal TotalAvailableHours { get; set; }
    public decimal HoursPerDay { get; set; }
    public int TotalDaysRequired { get; set; }
    public List<ScheduledDate> ScheduledDates { get; set; } = new();
}

public interface IAvailabilityService
{
    HandymanAvailabilityResult? CalculateHandymanAvailability(
        string handymanId,
        List<RequestedSlot> requestedSlots,
        DateTime startDate,
        decimal totalHours,
        List<int> subServiceIds,
        decimal hoursPerSlot,
        bool outOfRegular);
}
