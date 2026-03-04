using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class Masterguide
{
    public int MasterId { get; set; }

    public string? HandymanId { get; set; }

    public virtual Handyman? Handyman { get; set; }
}
