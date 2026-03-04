using MediatR;

namespace HandymanServices.Application.Features.Admin.Commands;

public record UpdateExperienceTierCommand : IRequest<object>
{
    public int ExptierId { get; init; }
    public string? TierName { get; init; }
    public double? BoostPercentage { get; init; }
}

public record UpdateGradeBoostCommand : IRequest<object>
{
    public int GradeBoostId { get; init; }
    public double? BoostPercentage { get; init; }
}

public record UpdateInstituteTierBoostCommand : IRequest<object>
{
    public int InstituteTierId { get; init; }
    public double? BoostPercentage { get; init; }
}

public record UpdateCourseLevelBoostCommand : IRequest<object>
{
    public int CourseLevelId { get; init; }
    public double? BoostPercentage { get; init; }
}
