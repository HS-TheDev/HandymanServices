using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class Master
{
    public int MasterId { get; set; }

    public string? HandymanId { get; set; }

    public double? MasterRating { get; set; }

    public virtual Handyman? Handyman { get; set; }

    public virtual ICollection<TrainingSession> TrainingSessions { get; set; } = new List<TrainingSession>();
}
