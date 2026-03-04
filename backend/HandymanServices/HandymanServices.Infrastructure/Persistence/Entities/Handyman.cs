using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class Handyman
{
    public string HandymanId { get; set; } = null!;

    public int? UserId { get; set; }

    public double? Radius { get; set; }

    public int? Status { get; set; }

    public decimal? Rating { get; set; }

    public virtual ICollection<Assignment> Assignments { get; set; } = new List<Assignment>();

    public virtual ICollection<FavoriteHandyman> FavoriteHandymen { get; set; } = new List<FavoriteHandyman>();

    public virtual ICollection<HandyManSchedule> HandyManSchedules { get; set; } = new List<HandyManSchedule>();

    public virtual ICollection<HandyManService> HandyManServices { get; set; } = new List<HandyManService>();

    public virtual ICollection<HandymanCertification> HandymanCertifications { get; set; } = new List<HandymanCertification>();

    public virtual ICollection<Masterguide> Masterguides { get; set; } = new List<Masterguide>();

    public virtual ICollection<Master> Masters { get; set; } = new List<Master>();

    public virtual ICollection<Report> Reports { get; set; } = new List<Report>();

    public virtual ICollection<Request> Requests { get; set; } = new List<Request>();

    public virtual ICollection<SessionEnrollment> SessionEnrollments { get; set; } = new List<SessionEnrollment>();

    public virtual User? User { get; set; }
}
