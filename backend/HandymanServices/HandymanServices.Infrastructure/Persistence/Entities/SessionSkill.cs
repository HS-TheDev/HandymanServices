using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class SessionSkill
{
    public int SessionSkillId { get; set; }

    public int SessionId { get; set; }

    public int SubId { get; set; }

    public virtual ICollection<EnrollmentSkillGrade> EnrollmentSkillGrades { get; set; } = new List<EnrollmentSkillGrade>();

    public virtual TrainingSession Session { get; set; } = null!;

    public virtual SubService Sub { get; set; } = null!;
}
