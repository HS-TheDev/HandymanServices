using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class FavoriteHandyman
{
    public int FavId { get; set; }

    public string HandymanId { get; set; } = null!;

    public string CustomerId { get; set; } = null!;

    public virtual Customer Customer { get; set; } = null!;

    public virtual Handyman Handyman { get; set; } = null!;
}
