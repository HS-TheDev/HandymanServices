using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class InstituteCourse
{
    public int TypeId { get; set; }

    public int InstituteId { get; set; }

    public string TypeName { get; set; } = null!;

    public int? Duration { get; set; }

    public int? CourseLevel { get; set; }

    public virtual Institute Institute { get; set; } = null!;

    public virtual ICollection<RegisterStudent> RegisterStudents { get; set; } = new List<RegisterStudent>();
}
