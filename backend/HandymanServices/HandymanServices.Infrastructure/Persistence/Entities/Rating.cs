using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class Rating
{
    public int RatingId { get; set; }

    public int? ReqId { get; set; }

    public double? CustomerRating { get; set; }

    public double? HandymanRating { get; set; }

    public virtual Request? Req { get; set; }
}
