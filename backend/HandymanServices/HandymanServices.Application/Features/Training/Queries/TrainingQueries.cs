using MediatR;

namespace HandymanServices.Application.Features.Training.Queries;

public record GetTrainingSessionsQuery(int? MasterId = null) : IRequest<object>;
public record GetTrainingSessionByIdQuery(int SessionId) : IRequest<object>;
public record GetEnrollmentsQuery(int SessionId) : IRequest<object>;
