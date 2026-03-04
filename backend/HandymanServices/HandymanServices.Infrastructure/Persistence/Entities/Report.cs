using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class Report
{
    public int ReportId { get; set; }

    public int? ReqId { get; set; }

    public string? HandymanId { get; set; }

    public string? CustomerId { get; set; }

    public string? Reason { get; set; }

    public string? Description { get; set; }

    public virtual Customer? Customer { get; set; }

    public virtual Handyman? Handyman { get; set; }

    public virtual Request? Req { get; set; }
}
