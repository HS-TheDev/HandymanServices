using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class HandyManService
{
    public int HsId { get; set; }

    public int? ServiceId { get; set; }

    public int? SubServiceId { get; set; }

    public decimal? Price { get; set; }

    public string? HandymanId { get; set; }

    public double? AverageRating { get; set; }

    public bool TrainingApplied { get; set; }

    public virtual Handyman? Handyman { get; set; }

    public virtual Service? Service { get; set; }

    public virtual SubService? SubService { get; set; }
}
