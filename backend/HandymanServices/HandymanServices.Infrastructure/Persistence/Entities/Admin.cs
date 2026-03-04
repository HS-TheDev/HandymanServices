using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class Admin
{
    public string AdminId { get; set; } = null!;

    public int UserId { get; set; }

    public virtual User User { get; set; } = null!;
}
