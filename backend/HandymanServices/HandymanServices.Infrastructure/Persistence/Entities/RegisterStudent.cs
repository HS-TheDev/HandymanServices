using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class RegisterStudent
{
    public int StudentId { get; set; }

    public int? TypeId { get; set; }

    public int? CourseLevel { get; set; }

    public string? Cnic { get; set; }

    public string? Grade { get; set; }

    public virtual InstituteCourse? Type { get; set; }
}
