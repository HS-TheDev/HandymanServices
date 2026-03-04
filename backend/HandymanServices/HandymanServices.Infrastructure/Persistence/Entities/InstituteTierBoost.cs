using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class InstituteTierBoost
{
    public int InstituteTierId { get; set; }

    public string TierName { get; set; } = null!;

    public double BoostPercentage { get; set; }
}
