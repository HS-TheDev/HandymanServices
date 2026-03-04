using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class GradeBoost
{
    public int GradeBoostId { get; set; }

    public string Grade { get; set; } = null!;

    public double BoostPercentage { get; set; }
}
