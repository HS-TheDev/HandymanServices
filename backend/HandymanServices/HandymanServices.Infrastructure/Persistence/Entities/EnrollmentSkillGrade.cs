using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class EnrollmentSkillGrade
{
    public int GradeId { get; set; }

    public int EnrollmentId { get; set; }

    public int SessionSkillId { get; set; }

    public string? Grade { get; set; }

    public virtual SessionEnrollment Enrollment { get; set; } = null!;

    public virtual SessionSkill SessionSkill { get; set; } = null!;
}
