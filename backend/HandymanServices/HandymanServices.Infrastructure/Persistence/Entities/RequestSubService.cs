using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class RequestSubService
{
    public int RssId { get; set; }

    public int ReqId { get; set; }

    public int SubId { get; set; }

    public decimal? RequestSubserviceprice { get; set; }

    public decimal? OfferedPrice { get; set; }

    public virtual Request Req { get; set; } = null!;

    public virtual SubService Sub { get; set; } = null!;
}
