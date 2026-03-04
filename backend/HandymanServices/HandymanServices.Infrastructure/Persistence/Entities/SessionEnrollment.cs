using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class SessionEnrollment
{
    public int EnrollmentId { get; set; }

    public int SessionId { get; set; }

    public string HId { get; set; } = null!;

    public DateTime EnrollmentDate { get; set; }

    public virtual ICollection<EnrollmentSkillGrade> EnrollmentSkillGrades { get; set; } = new List<EnrollmentSkillGrade>();

    public virtual Handyman HIdNavigation { get; set; } = null!;

    public virtual TrainingSession Session { get; set; } = null!;
}
