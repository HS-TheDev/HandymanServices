using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class User
{
    public int UserId { get; set; }

    public string? Fname { get; set; }

    public string? Lname { get; set; }

    public string? Email { get; set; }

    public string? Password { get; set; }

    public double? Locationlong { get; set; }

    public double? Locationlat { get; set; }

    public string? ContactNo { get; set; }

    public string? Userimage { get; set; }

    public string? Role { get; set; }

    public string? Cnic { get; set; }

    public virtual ICollection<Admin> Admins { get; set; } = new List<Admin>();

    public virtual ICollection<Handyman> Handymen { get; set; } = new List<Handyman>();
}
