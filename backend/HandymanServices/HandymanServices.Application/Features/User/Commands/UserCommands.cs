using MediatR;

namespace HandymanServices.Application.Features.User.Commands;

public record LoginCommand : IRequest<object>
{
    public string Email { get; init; } = default!;
    public string Password { get; init; } = default!;
}

public record RegisterCommand : IRequest<object>
{
    public string Fname { get; init; } = default!;
    public string Lname { get; init; } = default!;
    public string Email { get; init; } = default!;
    public string Password { get; init; } = default!;
    public string? ContactNo { get; init; }
    public string? Cnic { get; init; }
    public double? Locationlat { get; init; }
    public double? Locationlong { get; init; }
    public string Role { get; init; } = default!;
}
