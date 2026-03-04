using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class HandymanCertification
{
    public int CertificationId { get; set; }

    public string? HandymanId { get; set; }

    public int? ServiceId { get; set; }

    public int? InstituteId { get; set; }

    public int? ExperienceYear { get; set; }

    public string? CertificationPath { get; set; }

    public int? Status { get; set; }

    public virtual Handyman? Handyman { get; set; }

    public virtual Institute? Institute { get; set; }

    public virtual Service? Service { get; set; }
}
