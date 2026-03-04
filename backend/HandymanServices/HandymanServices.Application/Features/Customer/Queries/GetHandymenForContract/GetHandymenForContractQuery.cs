using MediatR;

namespace HandymanServices.Application.Features.Customer.Queries.GetHandymenForContract;

public record GetHandymenForContractQuery : IRequest<object>
{
    public string CustomerId { get; init; } = default!;
    public List<int> SubServiceIds { get; init; } = new();
    public List<int> ServiceIds { get; init; } = new();
    public DateTime StartDate { get; init; }
    public DateTime EndDate { get; init; }
    public int TotalDays { get; init; }
    public double Lat { get; init; }
    public double Lng { get; init; }
    public bool IsUrgent { get; init; }
    public string ContractType { get; init; } = "Fixed";
}
