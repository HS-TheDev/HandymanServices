using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class MultipleRating
{
    public int RatingId { get; set; }

    public int ReqId { get; set; }

    public double? Professionalism { get; set; }

    public double? QualityOfWork { get; set; }

    public double? Punctuality { get; set; }

    public double? Communication { get; set; }

    public double? CustomerCommunication { get; set; }

    public double? CustomerCooperation { get; set; }

    public virtual Request Req { get; set; } = null!;

    public virtual ICollection<SubserviceRating> SubserviceRatings { get; set; } = new List<SubserviceRating>();
}
