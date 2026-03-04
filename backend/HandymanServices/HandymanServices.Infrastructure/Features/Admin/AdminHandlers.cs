using HandymanServices.Application.Features.Admin.Commands;
using HandymanServices.Application.Features.Admin.Queries;
using HandymanServices.Infrastructure.Persistence;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Features.Admin;

public class GetBoostConfigurationHandler : IRequestHandler<GetBoostConfigurationQuery, object>
{
    private readonly HandymanDbContext _db;
    public GetBoostConfigurationHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(GetBoostConfigurationQuery request, CancellationToken cancellationToken)
    {
        var expTiers = await _db.ExperienceTiers
            .Select(t => new { t.ExptierId, t.TierName, t.BoostPercentage })
            .ToListAsync(cancellationToken);

        var gradeBoosts = await _db.GradeBoosts
            .Select(g => new { g.GradeBoostId, g.Grade, g.BoostPercentage })
            .ToListAsync(cancellationToken);

        var instituteTierBoosts = await _db.InstituteTierBoosts
            .Select(i => new { i.InstituteTierId, i.TierName, i.BoostPercentage })
            .ToListAsync(cancellationToken);

        var courseLevelBoosts = await _db.CourseLevelBoosts
            .Select(c => new { c.CourseLevelId, c.CourseLevel, c.BoostPercentage })
            .ToListAsync(cancellationToken);

        return new
        {
            success = true,
            experience_tiers = expTiers,
            grade_boosts = gradeBoosts,
            institute_tier_boosts = instituteTierBoosts,
            course_level_boosts = courseLevelBoosts
        };
    }
}

public class UpdateExperienceTierHandler : IRequestHandler<UpdateExperienceTierCommand, object>
{
    private readonly HandymanDbContext _db;
    public UpdateExperienceTierHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(UpdateExperienceTierCommand request, CancellationToken cancellationToken)
    {
        var tier = await _db.ExperienceTiers.FindAsync(new object[] { request.ExptierId }, cancellationToken);
        if (tier == null)
            return new { success = false, message = "Experience tier not found" };

        if (request.TierName != null) tier.TierName = request.TierName;
        if (request.BoostPercentage.HasValue) tier.BoostPercentage = request.BoostPercentage.Value;

        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Experience tier updated" };
    }
}

public class UpdateGradeBoostHandler : IRequestHandler<UpdateGradeBoostCommand, object>
{
    private readonly HandymanDbContext _db;
    public UpdateGradeBoostHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(UpdateGradeBoostCommand request, CancellationToken cancellationToken)
    {
        var gradeBoost = await _db.GradeBoosts.FindAsync(new object[] { request.GradeBoostId }, cancellationToken);
        if (gradeBoost == null)
            return new { success = false, message = "Grade boost not found" };

        if (request.BoostPercentage.HasValue) gradeBoost.BoostPercentage = request.BoostPercentage.Value;

        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Grade boost updated" };
    }
}

public class UpdateInstituteTierBoostHandler : IRequestHandler<UpdateInstituteTierBoostCommand, object>
{
    private readonly HandymanDbContext _db;
    public UpdateInstituteTierBoostHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(UpdateInstituteTierBoostCommand request, CancellationToken cancellationToken)
    {
        var boost = await _db.InstituteTierBoosts.FindAsync(new object[] { request.InstituteTierId }, cancellationToken);
        if (boost == null)
            return new { success = false, message = "Institute tier boost not found" };

        if (request.BoostPercentage.HasValue) boost.BoostPercentage = request.BoostPercentage.Value;

        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Institute tier boost updated" };
    }
}

public class UpdateCourseLevelBoostHandler : IRequestHandler<UpdateCourseLevelBoostCommand, object>
{
    private readonly HandymanDbContext _db;
    public UpdateCourseLevelBoostHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(UpdateCourseLevelBoostCommand request, CancellationToken cancellationToken)
    {
        var boost = await _db.CourseLevelBoosts.FindAsync(new object[] { request.CourseLevelId }, cancellationToken);
        if (boost == null)
            return new { success = false, message = "Course level boost not found" };

        if (request.BoostPercentage.HasValue) boost.BoostPercentage = request.BoostPercentage.Value;

        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Course level boost updated" };
    }
}
