using MediatR;

namespace HandymanServices.Application.Features.Institute.Commands;

public record CreateInstituteCommand : IRequest<object>
{
    public int UserId { get; init; }
    public string InstituteName { get; init; } = default!;
    public int? Ranking { get; init; }
}

public record UpdateInstituteCommand : IRequest<object>
{
    public int InstituteId { get; init; }
    public string? InstituteName { get; init; }
    public int? Ranking { get; init; }
}

public record DeleteInstituteCommand(int InstituteId) : IRequest<object>;

public record CreateInstituteCourseCommand : IRequest<object>
{
    public int InstituteId { get; init; }
    public string TypeName { get; init; } = default!;
    public int? Duration { get; init; }
    public int? CourseLevel { get; init; }
}

public record UpdateInstituteCourseCommand : IRequest<object>
{
    public int TypeId { get; init; }
    public string? TypeName { get; init; }
    public int? Duration { get; init; }
    public int? CourseLevel { get; init; }
}

public record DeleteInstituteCourseCommand(int TypeId) : IRequest<object>;
