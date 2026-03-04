using MediatR;

namespace HandymanServices.Application.Features.SubServices.Queries;

public record GetSubServicesQuery(int? ServiceId = null) : IRequest<object>;
public record GetSubServiceByIdQuery(int SubServiceId) : IRequest<object>;
