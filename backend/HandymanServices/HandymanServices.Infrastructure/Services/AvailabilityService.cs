using HandymanServices.Application.Interfaces;
using HandymanServices.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Services;

public class AvailabilityService : IAvailabilityService
{
    private readonly HandymanDbContext _db;

    public AvailabilityService(HandymanDbContext db)
    {
        _db = db;
    }

    public HandymanAvailabilityResult? CalculateHandymanAvailability(
        string handymanId,
        List<RequestedSlot> requestedSlots,
        DateTime startDate,
        decimal totalHours,
        List<int> subServiceIds,
        decimal hoursPerSlot,
        bool outOfRegular)
    {
        var availableSlots = new List<AvailableSlot>();
        DateTime now = DateTime.Now;

        foreach (var slot in requestedSlots)
        {
            DateTime checkDate = GetNextDateWithDayId(startDate, slot.DayId);

            // SHIFT RULE: If checkDate is today and the slot time has already passed → push to next week
            if (checkDate.Date == now.Date)
            {
                var slotTimes = _db.ScheduleSlots.FirstOrDefault(s => s.SlotId == slot.SlotId);
                if (slotTimes != null)
                {
                    TimeSpan? parsedSlotEnd = TryParseTimeString(slotTimes.SlotEnd);
                    if (parsedSlotEnd.HasValue)
                    {
                        if (now > checkDate.Date.Add(parsedSlotEnd.Value))
                            checkDate = checkDate.AddDays(7);
                    }
                    else
                    {
                        TimeSpan? parsedSlotStart = TryParseTimeString(slotTimes.SlotStart);
                        if (parsedSlotStart.HasValue)
                        {
                            if (now > checkDate.Date.Add(parsedSlotStart.Value).AddHours(1))
                                checkDate = checkDate.AddDays(7);
                        }
                    }
                }
            }

            bool worksThisSlot = _db.HandyManSchedules.Any(s =>
                s.HandymanId == handymanId &&
                s.DayId == slot.DayId &&
                s.SlotId == slot.SlotId &&
                s.Status == 1);

            if (!worksThisSlot && !outOfRegular)
                continue;

            var matchingReqIds = _db.RequestData
                .Where(rd =>
                    rd.ServiceDate.ToDateTime(TimeOnly.MinValue).Date == checkDate.Date &&
                    rd.DayId == slot.DayId &&
                    rd.SlotId == slot.SlotId)
                .Select(rd => rd.ReqId)
                .Distinct()
                .ToList();

            var isBooked = matchingReqIds.Any(reqId =>
            {
                var req = _db.Requests.FirstOrDefault(r => r.ReqId == reqId && r.HandymanId != null && r.HandymanId.Trim() == handymanId.Trim());
                if (req == null) return false;
                string? status = req.Status?.Trim().ToLower();
                return status == "schedule" || status == "ongoing";
            });

            if (!isBooked)
            {
                availableSlots.Add(new AvailableSlot
                {
                    Date = checkDate.ToString("yyyy-MM-dd"),
                    DayId = slot.DayId,
                    SlotId = slot.SlotId
                });
            }
        }

        if (availableSlots.Count == 0)
            return null;

        int totalSlotsNeeded = (int)Math.Ceiling(totalHours / hoursPerSlot);
        var completeSchedule = new List<AvailableSlot>();
        var scheduledDatesList = new List<ScheduledDate>();
        var uniqueDates = new HashSet<DateTime>();
        var processedSlots = new HashSet<string>();

        for (int i = 0; i < totalSlotsNeeded; i++)
        {
            int slotIndex = i % availableSlots.Count;
            var baseSlot = availableSlots[slotIndex];
            int cycleNumber = i / availableSlots.Count;

            DateTime baseDate = DateTime.ParseExact(baseSlot.Date, "yyyy-MM-dd", null);
            DateTime scheduleDate = baseDate.AddDays(cycleNumber * 7);

            var slotTimes = _db.ScheduleSlots.FirstOrDefault(s => s.SlotId == baseSlot.SlotId);

            completeSchedule.Add(new AvailableSlot
            {
                Date = scheduleDate.ToString("yyyy-MM-dd"),
                DayId = baseSlot.DayId,
                SlotId = baseSlot.SlotId
            });

            string slotKey = $"{scheduleDate:yyyy-MM-dd}{baseSlot.DayId}{baseSlot.SlotId}";
            if (!processedSlots.Contains(slotKey))
            {
                scheduledDatesList.Add(new ScheduledDate
                {
                    Date = scheduleDate.ToString("yyyy-MM-dd"),
                    DayId = baseSlot.DayId,
                    SlotId = baseSlot.SlotId,
                    Time = slotTimes != null ? $"{slotTimes.SlotStart} - {slotTimes.SlotEnd}" : ""
                });
                processedSlots.Add(slotKey);
            }

            uniqueDates.Add(scheduleDate);
        }

        int totalDaysRequired = uniqueDates.Count;
        decimal hoursPerDay = totalHours / totalDaysRequired;

        return new HandymanAvailabilityResult
        {
            HandymanId = handymanId,
            AvailableSlots = completeSchedule,
            TotalAvailableHours = availableSlots.Count * hoursPerSlot,
            HoursPerDay = hoursPerDay,
            TotalDaysRequired = totalDaysRequired,
            ScheduledDates = scheduledDatesList
        };
    }

    private static DateTime GetNextDateWithDayId(DateTime startDate, int dayId)
    {
        int startDayOfWeek = (int)startDate.DayOfWeek;
        int targetDay = dayId == 1 ? 0 : dayId - 1;
        int daysAhead = (targetDay - startDayOfWeek + 7) % 7;
        return startDate.AddDays(daysAhead);
    }

    private static TimeSpan? TryParseTimeString(string? timeString)
    {
        if (string.IsNullOrWhiteSpace(timeString))
            return null;

        timeString = timeString.Trim();

        if (TimeSpan.TryParse(timeString, out TimeSpan ts))
            return ts;

        string[] formats = { "h\\:mm", "hh\\:mm", "h\\:mm\\:ss", "hh\\:mm\\:ss", "h:mm tt", "hh:mm tt", "H:mm", "HH:mm", "HH:mm:ss", "H:mm:ss" };
        if (DateTime.TryParseExact(timeString, formats, System.Globalization.CultureInfo.InvariantCulture, System.Globalization.DateTimeStyles.None, out DateTime dtExact))
            return dtExact.TimeOfDay;

        if (DateTime.TryParse(timeString, out DateTime dtLoose))
            return dtLoose.TimeOfDay;

        return null;
    }
}
