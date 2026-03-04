using HandymanServices.Application.Features.Training.Commands;
using HandymanServices.Application.Features.Training.Queries;
using HandymanServices.Infrastructure.Persistence;
using HandymanServices.Infrastructure.Persistence.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Features.Training;

public class GetTrainingSessionsHandler : IRequestHandler<GetTrainingSessionsQuery, object>
{
    private readonly HandymanDbContext _db;
    public GetTrainingSessionsHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(GetTrainingSessionsQuery request, CancellationToken cancellationToken)
    {
        var query = _db.TrainingSessions.AsQueryable();
        if (request.MasterId.HasValue)
            query = query.Where(s => s.MasterId == request.MasterId);

        var sessions = await query
            .Select(s => new
            {
                s.SessionId,
                s.SessionTitle,
                s.StartDate,
                s.EndDate,
                s.Status,
                s.MasterId,
                s.SessionLatitude,
                s.SessionLongitude,
                s.CreatedDate,
                EnrollmentCount = s.SessionEnrollments.Count,
                Skills = s.SessionSkills.Select(sk => new
                {
                    sk.SessionSkillId,
                    sk.SubId,
                    SubServiceName = sk.Sub != null ? sk.Sub.SubServiceName : null
                }).ToList()
            })
            .OrderByDescending(s => s.CreatedDate)
            .ToListAsync(cancellationToken);

        return new { success = true, count = sessions.Count, sessions };
    }
}

public class GetTrainingSessionByIdHandler : IRequestHandler<GetTrainingSessionByIdQuery, object>
{
    private readonly HandymanDbContext _db;
    public GetTrainingSessionByIdHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(GetTrainingSessionByIdQuery request, CancellationToken cancellationToken)
    {
        var session = await _db.TrainingSessions
            .Where(s => s.SessionId == request.SessionId)
            .Select(s => new
            {
                s.SessionId,
                s.SessionTitle,
                s.StartDate,
                s.EndDate,
                s.Status,
                s.MasterId,
                s.SessionLatitude,
                s.SessionLongitude,
                s.CreatedDate,
                Enrollments = s.SessionEnrollments.Select(e => new
                {
                    e.EnrollmentId,
                    e.HId,
                    e.EnrollmentDate,
                    HandymanName = e.HIdNavigation != null && e.HIdNavigation.User != null
                        ? e.HIdNavigation.User.Fname + " " + e.HIdNavigation.User.Lname
                        : null
                }).ToList(),
                Skills = s.SessionSkills.Select(sk => new
                {
                    sk.SessionSkillId,
                    sk.SubId,
                    SubServiceName = sk.Sub != null ? sk.Sub.SubServiceName : null
                }).ToList()
            })
            .FirstOrDefaultAsync(cancellationToken);

        if (session == null)
            return new { success = false, message = "Training session not found" };

        return new { success = true, session };
    }
}

public class GetEnrollmentsHandler : IRequestHandler<GetEnrollmentsQuery, object>
{
    private readonly HandymanDbContext _db;
    public GetEnrollmentsHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(GetEnrollmentsQuery request, CancellationToken cancellationToken)
    {
        var enrollments = await _db.SessionEnrollments
            .Where(e => e.SessionId == request.SessionId)
            .Select(e => new
            {
                e.EnrollmentId,
                e.SessionId,
                e.HId,
                e.EnrollmentDate,
                HandymanName = e.HIdNavigation != null && e.HIdNavigation.User != null
                    ? e.HIdNavigation.User.Fname + " " + e.HIdNavigation.User.Lname
                    : null,
                Grades = e.EnrollmentSkillGrades.Select(g => new
                {
                    g.GradeId,
                    g.SessionSkillId,
                    g.Grade
                }).ToList()
            })
            .ToListAsync(cancellationToken);

        return new { success = true, count = enrollments.Count, enrollments };
    }
}

public class CreateTrainingSessionHandler : IRequestHandler<CreateTrainingSessionCommand, object>
{
    private readonly HandymanDbContext _db;
    public CreateTrainingSessionHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(CreateTrainingSessionCommand request, CancellationToken cancellationToken)
    {
        var masterExists = await _db.Masters.AnyAsync(m => m.MasterId == request.MasterId, cancellationToken);
        if (!masterExists)
            return new { success = false, message = "Master not found" };

        var session = new TrainingSession
        {
            SessionTitle = request.SessionTitle,
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            MasterId = request.MasterId,
            SessionLatitude = request.SessionLatitude,
            SessionLongitude = request.SessionLongitude,
            Status = "pending"
        };
        _db.TrainingSessions.Add(session);
        await _db.SaveChangesAsync(cancellationToken);

        foreach (var subId in request.SubServiceIds)
        {
            _db.SessionSkills.Add(new SessionSkill { SessionId = session.SessionId, SubId = subId });
        }
        await _db.SaveChangesAsync(cancellationToken);

        return new { success = true, message = "Training session created", session_id = session.SessionId };
    }
}

public class UpdateTrainingSessionHandler : IRequestHandler<UpdateTrainingSessionCommand, object>
{
    private readonly HandymanDbContext _db;
    public UpdateTrainingSessionHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(UpdateTrainingSessionCommand request, CancellationToken cancellationToken)
    {
        var session = await _db.TrainingSessions.FindAsync(new object[] { request.SessionId }, cancellationToken);
        if (session == null)
            return new { success = false, message = "Training session not found" };

        if (request.SessionTitle != null) session.SessionTitle = request.SessionTitle;
        if (request.StartDate.HasValue) session.StartDate = request.StartDate.Value;
        if (request.EndDate.HasValue) session.EndDate = request.EndDate.Value;
        if (request.Status != null) session.Status = request.Status;

        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Training session updated" };
    }
}

public class DeleteTrainingSessionHandler : IRequestHandler<DeleteTrainingSessionCommand, object>
{
    private readonly HandymanDbContext _db;
    public DeleteTrainingSessionHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(DeleteTrainingSessionCommand request, CancellationToken cancellationToken)
    {
        var session = await _db.TrainingSessions.FindAsync(new object[] { request.SessionId }, cancellationToken);
        if (session == null)
            return new { success = false, message = "Training session not found" };

        _db.TrainingSessions.Remove(session);
        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Training session deleted" };
    }
}

public class EnrollHandymanHandler : IRequestHandler<EnrollHandymanCommand, object>
{
    private readonly HandymanDbContext _db;
    public EnrollHandymanHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(EnrollHandymanCommand request, CancellationToken cancellationToken)
    {
        var sessionExists = await _db.TrainingSessions.AnyAsync(s => s.SessionId == request.SessionId, cancellationToken);
        if (!sessionExists)
            return new { success = false, message = "Training session not found" };

        var handymanExists = await _db.Handymen.AnyAsync(h => h.HandymanId == request.HandymanId, cancellationToken);
        if (!handymanExists)
            return new { success = false, message = "Handyman not found" };

        var alreadyEnrolled = await _db.SessionEnrollments
            .AnyAsync(e => e.SessionId == request.SessionId && e.HId == request.HandymanId, cancellationToken);
        if (alreadyEnrolled)
            return new { success = false, message = "Handyman already enrolled in this session" };

        var enrollment = new SessionEnrollment
        {
            SessionId = request.SessionId,
            HId = request.HandymanId
        };
        _db.SessionEnrollments.Add(enrollment);
        await _db.SaveChangesAsync(cancellationToken);

        return new { success = true, message = "Handyman enrolled", enrollment_id = enrollment.EnrollmentId };
    }
}

public class RecordAttendanceHandler : IRequestHandler<RecordAttendanceCommand, object>
{
    private readonly HandymanDbContext _db;
    public RecordAttendanceHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(RecordAttendanceCommand request, CancellationToken cancellationToken)
    {
        var enrollmentExists = await _db.SessionEnrollments.AnyAsync(e => e.EnrollmentId == request.EnrollmentId, cancellationToken);
        if (!enrollmentExists)
            return new { success = false, message = "Enrollment not found" };

        var attendance = new Attendance
        {
            EnrollmentId = request.EnrollmentId,
            AttendanceDate = request.AttendanceDate,
            Status = request.Status
        };
        _db.Attendances.Add(attendance);
        await _db.SaveChangesAsync(cancellationToken);

        return new { success = true, message = "Attendance recorded", attendance_id = attendance.AttendanceId };
    }
}

public class AssignGradeHandler : IRequestHandler<AssignGradeCommand, object>
{
    private readonly HandymanDbContext _db;
    public AssignGradeHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(AssignGradeCommand request, CancellationToken cancellationToken)
    {
        var enrollmentExists = await _db.SessionEnrollments.AnyAsync(e => e.EnrollmentId == request.EnrollmentId, cancellationToken);
        if (!enrollmentExists)
            return new { success = false, message = "Enrollment not found" };

        var skillExists = await _db.SessionSkills.AnyAsync(s => s.SessionSkillId == request.SessionSkillId, cancellationToken);
        if (!skillExists)
            return new { success = false, message = "Session skill not found" };

        var existing = await _db.EnrollmentSkillGrades
            .FirstOrDefaultAsync(g => g.EnrollmentId == request.EnrollmentId && g.SessionSkillId == request.SessionSkillId, cancellationToken);

        if (existing != null)
        {
            existing.Grade = request.Grade;
        }
        else
        {
            _db.EnrollmentSkillGrades.Add(new EnrollmentSkillGrade
            {
                EnrollmentId = request.EnrollmentId,
                SessionSkillId = request.SessionSkillId,
                Grade = request.Grade
            });
        }

        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Grade assigned" };
    }
}
