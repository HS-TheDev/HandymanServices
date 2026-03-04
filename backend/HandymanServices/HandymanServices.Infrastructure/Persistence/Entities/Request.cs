using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class Request
{
    public int ReqId { get; set; }

    public string CustomerId { get; set; } = null!;

    public string HandymanId { get; set; } = null!;

    public string? ServiceId { get; set; }

    public DateTime? ReqTime { get; set; }

    public string Status { get; set; } = null!;

    public double? Locationlong { get; set; }

    public double? Locationlat { get; set; }

    public string? RescheduleBy { get; set; }

    public bool IsUrgent { get; set; }

    public DateOnly? VisitingDate { get; set; }

    public double? TotalHours { get; set; }

    public double? MonthlyPay { get; set; }

    public virtual ICollection<ContractDate> ContractDates { get; set; } = new List<ContractDate>();

    public virtual Customer Customer { get; set; } = null!;

    public virtual Handyman Handyman { get; set; } = null!;

    public virtual ICollection<MultipleRating> MultipleRatings { get; set; } = new List<MultipleRating>();

    public virtual ICollection<Rating> Ratings { get; set; } = new List<Rating>();

    public virtual ICollection<Report> Reports { get; set; } = new List<Report>();

    public virtual ICollection<RequestDatum> RequestData { get; set; } = new List<RequestDatum>();

    public virtual ICollection<RequestSubService> RequestSubServices { get; set; } = new List<RequestSubService>();

    public virtual ICollection<VisitingSlot> VisitingSlots { get; set; } = new List<VisitingSlot>();
}
