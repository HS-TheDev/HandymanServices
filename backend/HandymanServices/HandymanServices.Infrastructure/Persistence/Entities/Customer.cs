using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class Customer
{
    public string CustomerId { get; set; } = null!;

    public int UserId { get; set; }

    public int? Status { get; set; }

    public decimal? Rating { get; set; }

    public virtual ICollection<FavoriteHandyman> FavoriteHandymen { get; set; } = new List<FavoriteHandyman>();

    public virtual ICollection<Report> Reports { get; set; } = new List<Report>();

    public virtual ICollection<Request> Requests { get; set; } = new List<Request>();
}
