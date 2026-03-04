using MediatR;

namespace HandymanServices.Application.Features.Profile.Commands;

public record UpdateProfileCommand : IRequest<object>
{
    public int UserId { get; init; }
    public string? Fname { get; init; }
    public string? Lname { get; init; }
    public string? ContactNo { get; init; }
    public double? Locationlat { get; init; }
    public double? Locationlong { get; init; }
}

public record UploadProfileImageCommand : IRequest<object>
{
    public int UserId { get; init; }
    public string ImagePath { get; init; } = default!;
}
