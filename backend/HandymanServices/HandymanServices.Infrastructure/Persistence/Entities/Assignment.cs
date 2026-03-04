using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class Assignment
{
    public int AssignmentId { get; set; }

    public string? HandymanId { get; set; }

    public string? Task { get; set; }

    public string? TaskTitle { get; set; }

    public virtual Handyman? Handyman { get; set; }
}
