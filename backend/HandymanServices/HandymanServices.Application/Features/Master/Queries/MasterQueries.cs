using MediatR;

namespace HandymanServices.Application.Features.Master.Queries;

public record GetMastersQuery : IRequest<object>;
public record GetEligibleHandymenForMasterQuery : IRequest<object>;
