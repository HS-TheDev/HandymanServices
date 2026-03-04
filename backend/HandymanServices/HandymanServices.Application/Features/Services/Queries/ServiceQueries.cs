using MediatR;

namespace HandymanServices.Application.Features.Services.Queries;

public record GetServicesQuery : IRequest<object>;
public record GetServiceByIdQuery(int ServiceId) : IRequest<object>;
