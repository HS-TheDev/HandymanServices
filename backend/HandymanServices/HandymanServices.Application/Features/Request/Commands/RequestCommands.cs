using MediatR;

namespace HandymanServices.Application.Features.Request.Commands;

public record SendServiceRequestCommand : IRequest<object>
{
    public string CustomerId { get; init; } = default!;
    public string HandymanId { get; init; } = default!;
    public List<int> SubServiceIds { get; init; } = new();
    public decimal TotalHours { get; init; }
    public DateTime VisitingDate { get; init; }
    public double Locationlat { get; init; }
    public double Locationlong { get; init; }
    public List<ScheduleDateSlot> ScheduleDates { get; init; } = new();
    public bool IsUrgent { get; init; }
    public Dictionary<int, decimal>? OfferedPrices { get; init; }
}

public record ScheduleDateSlot
{
    public string Date { get; init; } = default!;
    public int DayId { get; init; }
    public int SlotId { get; init; }
}

public record AcceptRequestCommand(int ReqId, string HandymanId) : IRequest<object>;
public record DeleteRequestCommand(int ReqId) : IRequest<object>;
public record UpdateRequestStatusCommand(int ReqId, string Status, string? RescheduleBy) : IRequest<object>;
