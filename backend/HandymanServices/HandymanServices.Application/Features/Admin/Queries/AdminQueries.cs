using MediatR;

namespace HandymanServices.Application.Features.Admin.Queries;

public record GetBoostConfigurationQuery : IRequest<object>;
