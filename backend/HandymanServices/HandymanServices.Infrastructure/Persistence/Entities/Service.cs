using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class Service
{
    public int ServiceId { get; set; }

    public string? ServiceName { get; set; }

    public string? ServiceIcon { get; set; }

    public byte[]? SImage { get; set; }

    public virtual ICollection<HandyManService> HandyManServices { get; set; } = new List<HandyManService>();

    public virtual ICollection<HandymanCertification> HandymanCertifications { get; set; } = new List<HandymanCertification>();

    public virtual ICollection<SubService> SubServices { get; set; } = new List<SubService>();
}
