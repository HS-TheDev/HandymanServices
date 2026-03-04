using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class HandyManSchedule
{
    public int HandymanScheduleId { get; set; }

    public string? HandymanId { get; set; }

    public int? DayId { get; set; }

    public int? SlotId { get; set; }

    public int? Status { get; set; }

    public virtual WorkingDay? Day { get; set; }

    public virtual Handyman? Handyman { get; set; }

    public virtual ScheduleSlot? Slot { get; set; }
}
