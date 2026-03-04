using MediatR;

namespace HandymanServices.Application.Features.Training.Commands;

public record CreateTrainingSessionCommand : IRequest<object>
{
    public string SessionTitle { get; init; } = default!;
    public DateOnly StartDate { get; init; }
    public DateOnly EndDate { get; init; }
    public int MasterId { get; init; }
    public double? SessionLatitude { get; init; }
    public double? SessionLongitude { get; init; }
    public List<int> SubServiceIds { get; init; } = new();
}

public record UpdateTrainingSessionCommand : IRequest<object>
{
    public int SessionId { get; init; }
    public string? SessionTitle { get; init; }
    public DateOnly? StartDate { get; init; }
    public DateOnly? EndDate { get; init; }
    public string? Status { get; init; }
}

public record DeleteTrainingSessionCommand(int SessionId) : IRequest<object>;

public record EnrollHandymanCommand : IRequest<object>
{
    public int SessionId { get; init; }
    public string HandymanId { get; init; } = default!;
}

public record RecordAttendanceCommand : IRequest<object>
{
    public int EnrollmentId { get; init; }
    public DateOnly AttendanceDate { get; init; }
    public string Status { get; init; } = default!;
}

public record AssignGradeCommand : IRequest<object>
{
    public int EnrollmentId { get; init; }
    public int SessionSkillId { get; init; }
    public string Grade { get; init; } = default!;
}
