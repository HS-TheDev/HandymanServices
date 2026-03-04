using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class TrainingSession
{
    public int SessionId { get; set; }

    public string SessionTitle { get; set; } = null!;

    public DateOnly StartDate { get; set; }

    public DateOnly EndDate { get; set; }

    public string Status { get; set; } = null!;

    public int? MasterId { get; set; }

    public DateTime CreatedDate { get; set; }

    public double? SessionLongitude { get; set; }

    public double? SessionLatitude { get; set; }

    public virtual Master? Master { get; set; }

    public virtual ICollection<SessionEnrollment> SessionEnrollments { get; set; } = new List<SessionEnrollment>();

    public virtual ICollection<SessionSkill> SessionSkills { get; set; } = new List<SessionSkill>();
}
