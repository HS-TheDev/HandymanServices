using MediatR;

namespace HandymanServices.Application.Features.Tasks.Commands;

public record CreateAssignmentCommand : IRequest<object>
{
    public string HandymanId { get; init; } = default!;
    public string TaskTitle { get; init; } = default!;
    public string Task { get; init; } = default!;
}

public record UpdateAssignmentCommand : IRequest<object>
{
    public int AssignmentId { get; init; }
    public string? TaskTitle { get; init; }
    public string? Task { get; init; }
}

public record DeleteAssignmentCommand(int AssignmentId) : IRequest<object>;
