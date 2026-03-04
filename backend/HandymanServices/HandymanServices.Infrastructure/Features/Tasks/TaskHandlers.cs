using HandymanServices.Application.Features.Tasks.Commands;
using HandymanServices.Application.Features.Tasks.Queries;
using HandymanServices.Infrastructure.Persistence;
using HandymanServices.Infrastructure.Persistence.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Features.Tasks;

public class GetAssignmentsHandler : IRequestHandler<GetAssignmentsQuery, object>
{
    private readonly HandymanDbContext _db;
    public GetAssignmentsHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(GetAssignmentsQuery request, CancellationToken cancellationToken)
    {
        var query = _db.Assignments.AsQueryable();
        if (!string.IsNullOrEmpty(request.HandymanId))
            query = query.Where(a => a.HandymanId == request.HandymanId);

        var assignments = await query
            .Select(a => new
            {
                a.AssignmentId,
                a.HandymanId,
                a.TaskTitle,
                a.Task
            })
            .ToListAsync(cancellationToken);

        return new { success = true, count = assignments.Count, assignments };
    }
}

public class CreateAssignmentHandler : IRequestHandler<CreateAssignmentCommand, object>
{
    private readonly HandymanDbContext _db;
    public CreateAssignmentHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(CreateAssignmentCommand request, CancellationToken cancellationToken)
    {
        var handymanExists = await _db.Handymen.AnyAsync(h => h.HandymanId == request.HandymanId, cancellationToken);
        if (!handymanExists)
            return new { success = false, message = "Handyman not found" };

        var assignment = new Assignment
        {
            HandymanId = request.HandymanId,
            TaskTitle = request.TaskTitle,
            Task = request.Task
        };
        _db.Assignments.Add(assignment);
        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Assignment created", assignment_id = assignment.AssignmentId };
    }
}

public class UpdateAssignmentHandler : IRequestHandler<UpdateAssignmentCommand, object>
{
    private readonly HandymanDbContext _db;
    public UpdateAssignmentHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(UpdateAssignmentCommand request, CancellationToken cancellationToken)
    {
        var assignment = await _db.Assignments.FindAsync(new object[] { request.AssignmentId }, cancellationToken);
        if (assignment == null)
            return new { success = false, message = "Assignment not found" };

        if (request.TaskTitle != null) assignment.TaskTitle = request.TaskTitle;
        if (request.Task != null) assignment.Task = request.Task;

        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Assignment updated" };
    }
}

public class DeleteAssignmentHandler : IRequestHandler<DeleteAssignmentCommand, object>
{
    private readonly HandymanDbContext _db;
    public DeleteAssignmentHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(DeleteAssignmentCommand request, CancellationToken cancellationToken)
    {
        var assignment = await _db.Assignments.FindAsync(new object[] { request.AssignmentId }, cancellationToken);
        if (assignment == null)
            return new { success = false, message = "Assignment not found" };

        _db.Assignments.Remove(assignment);
        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Assignment deleted" };
    }
}
