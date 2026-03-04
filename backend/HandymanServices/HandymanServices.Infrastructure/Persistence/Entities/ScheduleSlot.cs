using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class ScheduleSlot
{
    public int SlotId { get; set; }

    public string? SlotStart { get; set; }

    public string? SlotEnd { get; set; }

    public virtual ICollection<HandyManSchedule> HandyManSchedules { get; set; } = new List<HandyManSchedule>();

    public virtual ICollection<VisitingSlot> VisitingSlots { get; set; } = new List<VisitingSlot>();
}
