using MediatR;

namespace HandymanServices.Application.Features.HandymanSchedule.Queries;

public record GetScheduleQuery(string HandymanId) : IRequest<object>;
