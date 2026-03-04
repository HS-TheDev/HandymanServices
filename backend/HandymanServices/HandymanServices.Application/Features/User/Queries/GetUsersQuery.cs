using MediatR;

namespace HandymanServices.Application.Features.User.Queries;

public record GetUsersQuery : IRequest<object>;
