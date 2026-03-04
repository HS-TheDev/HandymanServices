using System;
using System.Collections.Generic;

namespace HandymanServices.Infrastructure.Persistence.Entities;

public partial class Chat
{
    public int ChatId { get; set; }

    public string? SenderId { get; set; }

    public string? ReceiverId { get; set; }

    public string? Text { get; set; }

    public DateTime? DateTime { get; set; }
}
