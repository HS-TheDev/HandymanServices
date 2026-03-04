using MediatR;

namespace HandymanServices.Application.Features.Request.Queries;

public record GetValidRequestsQuery(string HandymanId) : IRequest<object>;
