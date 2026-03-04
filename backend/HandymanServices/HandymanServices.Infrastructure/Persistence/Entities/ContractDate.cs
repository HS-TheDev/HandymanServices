using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class ContractDate
{
    public int CdId { get; set; }

    public int ReqId { get; set; }

    public DateOnly ContractDate1 { get; set; }

    public bool IsAvailable { get; set; }

    public int? DayId { get; set; }

    public virtual Request Req { get; set; } = null!;
}
