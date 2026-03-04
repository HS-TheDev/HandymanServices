using HandymanServices.Application.Features.Institute.Commands;
using HandymanServices.Application.Features.Institute.Queries;
using HandymanServices.Infrastructure.Persistence;
using HandymanServices.Infrastructure.Persistence.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Features.Institute;

public class GetInstitutesHandler : IRequestHandler<GetInstitutesQuery, object>
{
    private readonly HandymanDbContext _db;
    public GetInstitutesHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(GetInstitutesQuery request, CancellationToken cancellationToken)
    {
        var institutes = await _db.Institutes
            .Select(i => new
            {
                i.InstituteId,
                i.InstituteName,
                i.Ranking,
                i.UserId,
                CourseCount = i.InstituteCourses.Count
            })
            .ToListAsync(cancellationToken);
        return new { success = true, count = institutes.Count, institutes };
    }
}

public class GetInstituteByIdHandler : IRequestHandler<GetInstituteByIdQuery, object>
{
    private readonly HandymanDbContext _db;
    public GetInstituteByIdHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(GetInstituteByIdQuery request, CancellationToken cancellationToken)
    {
        var institute = await _db.Institutes
            .Where(i => i.InstituteId == request.InstituteId)
            .Select(i => new
            {
                i.InstituteId,
                i.InstituteName,
                i.Ranking,
                i.UserId,
                Courses = i.InstituteCourses.Select(c => new
                {
                    c.TypeId,
                    c.TypeName,
                    c.CourseLevel,
                    c.Duration
                }).ToList()
            })
            .FirstOrDefaultAsync(cancellationToken);

        if (institute == null)
            return new { success = false, message = "Institute not found" };
        return new { success = true, institute };
    }
}

public class GetInstituteCoursesHandler : IRequestHandler<GetInstituteCoursesQuery, object>
{
    private readonly HandymanDbContext _db;
    public GetInstituteCoursesHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(GetInstituteCoursesQuery request, CancellationToken cancellationToken)
    {
        var courses = await _db.InstituteCourses
            .Where(c => c.InstituteId == request.InstituteId)
            .Select(c => new { c.TypeId, c.TypeName, c.CourseLevel, c.Duration })
            .ToListAsync(cancellationToken);
        return new { success = true, count = courses.Count, courses };
    }
}

public class CreateInstituteHandler : IRequestHandler<CreateInstituteCommand, object>
{
    private readonly HandymanDbContext _db;
    public CreateInstituteHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(CreateInstituteCommand request, CancellationToken cancellationToken)
    {
        var institute = new Persistence.Entities.Institute
        {
            UserId = request.UserId,
            InstituteName = request.InstituteName,
            Ranking = request.Ranking
        };
        _db.Institutes.Add(institute);
        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Institute created", institute_id = institute.InstituteId };
    }
}

public class UpdateInstituteHandler : IRequestHandler<UpdateInstituteCommand, object>
{
    private readonly HandymanDbContext _db;
    public UpdateInstituteHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(UpdateInstituteCommand request, CancellationToken cancellationToken)
    {
        var institute = await _db.Institutes.FindAsync(new object[] { request.InstituteId }, cancellationToken);
        if (institute == null)
            return new { success = false, message = "Institute not found" };

        if (request.InstituteName != null) institute.InstituteName = request.InstituteName;
        if (request.Ranking.HasValue) institute.Ranking = request.Ranking;

        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Institute updated" };
    }
}

public class DeleteInstituteHandler : IRequestHandler<DeleteInstituteCommand, object>
{
    private readonly HandymanDbContext _db;
    public DeleteInstituteHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(DeleteInstituteCommand request, CancellationToken cancellationToken)
    {
        var institute = await _db.Institutes.FindAsync(new object[] { request.InstituteId }, cancellationToken);
        if (institute == null)
            return new { success = false, message = "Institute not found" };

        _db.Institutes.Remove(institute);
        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Institute deleted" };
    }
}

public class CreateInstituteCourseHandler : IRequestHandler<CreateInstituteCourseCommand, object>
{
    private readonly HandymanDbContext _db;
    public CreateInstituteCourseHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(CreateInstituteCourseCommand request, CancellationToken cancellationToken)
    {
        var instituteExists = await _db.Institutes.AnyAsync(i => i.InstituteId == request.InstituteId, cancellationToken);
        if (!instituteExists)
            return new { success = false, message = "Institute not found" };

        var course = new InstituteCourse
        {
            InstituteId = request.InstituteId,
            TypeName = request.TypeName,
            Duration = request.Duration,
            CourseLevel = request.CourseLevel
        };
        _db.InstituteCourses.Add(course);
        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Course created", type_id = course.TypeId };
    }
}

public class UpdateInstituteCourseHandler : IRequestHandler<UpdateInstituteCourseCommand, object>
{
    private readonly HandymanDbContext _db;
    public UpdateInstituteCourseHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(UpdateInstituteCourseCommand request, CancellationToken cancellationToken)
    {
        var course = await _db.InstituteCourses.FindAsync(new object[] { request.TypeId }, cancellationToken);
        if (course == null)
            return new { success = false, message = "Course not found" };

        if (request.TypeName != null) course.TypeName = request.TypeName;
        if (request.Duration.HasValue) course.Duration = request.Duration;
        if (request.CourseLevel.HasValue) course.CourseLevel = request.CourseLevel;

        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Course updated" };
    }
}

public class DeleteInstituteCourseHandler : IRequestHandler<DeleteInstituteCourseCommand, object>
{
    private readonly HandymanDbContext _db;
    public DeleteInstituteCourseHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(DeleteInstituteCourseCommand request, CancellationToken cancellationToken)
    {
        var course = await _db.InstituteCourses.FindAsync(new object[] { request.TypeId }, cancellationToken);
        if (course == null)
            return new { success = false, message = "Course not found" };

        _db.InstituteCourses.Remove(course);
        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Course deleted" };
    }
}
