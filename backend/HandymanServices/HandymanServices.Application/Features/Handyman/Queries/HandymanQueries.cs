using MediatR;

namespace HandymanServices.Application.Features.Handyman.Queries;

public record GetCertificatesByHandymanQuery(string HandymanId) : IRequest<object>;
public record GetServicesByHandymanQuery(string HandymanId) : IRequest<object>;
public record GetAveragePriceQuery(int SubServiceId) : IRequest<object>;
public record CalculatePriceQuery(string HandymanId, int SubServiceId) : IRequest<object>;
