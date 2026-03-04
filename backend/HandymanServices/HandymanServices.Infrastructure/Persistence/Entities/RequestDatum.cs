using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class RequestDatum
{
    public int RdId { get; set; }

    public int ReqId { get; set; }

    public DateOnly ServiceDate { get; set; }

    public int SlotId { get; set; }

    public int DayId { get; set; }

    public virtual Request Req { get; set; } = null!;
}
