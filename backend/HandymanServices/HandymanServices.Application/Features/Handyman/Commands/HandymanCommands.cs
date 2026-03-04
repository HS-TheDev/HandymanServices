using MediatR;

namespace HandymanServices.Application.Features.Handyman.Commands;

public record UploadCertificateCommand : IRequest<object>
{
    public string HandymanId { get; init; } = default!;
    public int? ServiceId { get; init; }
    public int? InstituteId { get; init; }
    public int? ExperienceYear { get; init; }
    public string CertificationPath { get; init; } = default!;
}

public record UpdatePriceCommand(int UserId, int SubId, decimal NewPrice) : IRequest<object>;

public record DeleteHandymanServiceByUserCommand(int UserId, int ServiceId) : IRequest<object>;

public record DeleteHandymanSubserviceByUserCommand(int UserId, int SubId) : IRequest<object>;

public record HandymanServiceItem
{
    public string HandymanId { get; init; } = default!;
    public int ServiceId { get; init; }
    public int SubServiceId { get; init; }
    public decimal Price { get; init; }
}

public record AddHandymanServicesCommand(List<HandymanServiceItem> Services) : IRequest<object>;

public record UpdateHandymanLocationCommand(string HandymanId, double Latitude, double Longitude) : IRequest<object>;

public record UpdateHandymanRadiusCommand(string HandymanId, double Radius) : IRequest<object>;
