using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class CourseLevelBoost
{
    public int CourseLevelId { get; set; }

    public string CourseLevel { get; set; } = null!;

    public double BoostPercentage { get; set; }
}
