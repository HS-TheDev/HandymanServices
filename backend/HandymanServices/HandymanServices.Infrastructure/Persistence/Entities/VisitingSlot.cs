using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class VisitingSlot
{
    public int VisitingSlotId { get; set; }

    public int ReqId { get; set; }

    public int SlotId { get; set; }

    public DateTime? CreatedAt { get; set; }

    public virtual Request Req { get; set; } = null!;

    public virtual ScheduleSlot Slot { get; set; } = null!;
}
