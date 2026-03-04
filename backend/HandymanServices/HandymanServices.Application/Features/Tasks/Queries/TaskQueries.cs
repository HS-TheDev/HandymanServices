using MediatR;

namespace HandymanServices.Application.Features.Tasks.Queries;

public record GetAssignmentsQuery(string? HandymanId = null) : IRequest<object>;
