using MediatR;

namespace HandymanServices.Application.Features.Profile.Queries;

public record GetProfileQuery(int UserId) : IRequest<object>;
