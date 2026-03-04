using MediatR;
using HandymanServices.Application.Interfaces;

namespace HandymanServices.Application.Features.Customer.Queries.GetAvailableHandymen;

public record GetAvailableHandymenQuery : IRequest<object>
{
    public string CustomerId { get; init; } = default!;
    public List<int> SubServiceIds { get; init; } = new();
    public List<RequestedSlot> ScheduleDates { get; init; } = new();
    public decimal TotalHours { get; init; }
    public DateTime StartDate { get; init; }
    public double Lat { get; init; }
    public double Lng { get; init; }
    public bool IsUrgent { get; init; }
    public bool IsOutOfRegular { get; init; }
}
