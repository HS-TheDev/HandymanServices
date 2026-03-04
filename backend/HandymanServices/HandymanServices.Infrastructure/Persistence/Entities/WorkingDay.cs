using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class WorkingDay
{
    public int DayId { get; set; }

    public string? DayName { get; set; }

    public virtual ICollection<HandyManSchedule> HandyManSchedules { get; set; } = new List<HandyManSchedule>();
}
