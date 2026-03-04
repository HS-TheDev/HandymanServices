using MediatR;

namespace HandymanServices.Application.Features.HandymanSchedule.Commands;

public record AddScheduleSlotCommand : IRequest<object>
{
    public string HandymanId { get; init; } = default!;
    public int DayId { get; init; }
    public int SlotId { get; init; }
}

public record UpdateScheduleCommand : IRequest<object>
{
    public int ScheduleId { get; init; }
    public int? Status { get; init; }
}

public record DeleteScheduleCommand(int ScheduleId) : IRequest<object>;
