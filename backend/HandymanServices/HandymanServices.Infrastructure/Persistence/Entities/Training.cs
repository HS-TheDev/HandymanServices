using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class Training
{
    public int TrainingId { get; set; }

    public int? MasterId { get; set; }

    public string? HandymanId { get; set; }

    public int? ServiceId { get; set; }

    public int? Status { get; set; }
}
