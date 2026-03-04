using MediatR;

namespace HandymanServices.Application.Features.Services.Commands;

public record CreateServiceCommand : IRequest<object>
{
    public string ServiceName { get; init; } = default!;
    public string? ServiceIcon { get; init; }
}

public record UpdateServiceCommand : IRequest<object>
{
    public int ServiceId { get; init; }
    public string? ServiceName { get; init; }
    public string? ServiceIcon { get; init; }
}

public record DeleteServiceCommand(int ServiceId) : IRequest<object>;
