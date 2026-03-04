using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class Institute
{
    public int InstituteId { get; set; }

    public int UserId { get; set; }

    public string InstituteName { get; set; } = null!;

    public int? Ranking { get; set; }

    public virtual ICollection<HandymanCertification> HandymanCertifications { get; set; } = new List<HandymanCertification>();

    public virtual ICollection<InstituteCourse> InstituteCourses { get; set; } = new List<InstituteCourse>();
}
