using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class SubService
{
    public int SubServiceId { get; set; }

    public int? ServiceId { get; set; }

    public string? SubServiceName { get; set; }

    public byte[]? SubSImage { get; set; }

    public decimal BasePrice { get; set; }

    public virtual ICollection<HandyManService> HandyManServices { get; set; } = new List<HandyManService>();

    public virtual ICollection<RequestSubService> RequestSubServices { get; set; } = new List<RequestSubService>();

    public virtual Service? Service { get; set; }

    public virtual ICollection<SessionSkill> SessionSkills { get; set; } = new List<SessionSkill>();

    public virtual ICollection<SubserviceRating> SubserviceRatings { get; set; } = new List<SubserviceRating>();
}
