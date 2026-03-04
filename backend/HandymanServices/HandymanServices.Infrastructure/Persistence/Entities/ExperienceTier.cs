using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class ExperienceTier
{
    public int ExptierId { get; set; }

    public string TierName { get; set; } = null!;

    public double BoostPercentage { get; set; }
}
