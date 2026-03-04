using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class SubserviceRating
{
    public int SubserviceRatingId { get; set; }

    public int RatingId { get; set; }

    public int SubId { get; set; }

    public double Rating { get; set; }

    public virtual MultipleRating RatingNavigation { get; set; } = null!;

    public virtual SubService Sub { get; set; } = null!;
}
