using MediatR;

namespace HandymanServices.Application.Features.SubServices.Commands;

public record CreateSubServiceCommand : IRequest<object>
{
    public int ServiceId { get; init; }
    public string SubServiceName { get; init; } = default!;
    public decimal BasePrice { get; init; }
}

public record UpdateSubServiceCommand : IRequest<object>
{
    public int SubServiceId { get; init; }
    public string? SubServiceName { get; init; }
    public decimal? BasePrice { get; init; }
}

public record DeleteSubServiceCommand(int SubServiceId) : IRequest<object>;
