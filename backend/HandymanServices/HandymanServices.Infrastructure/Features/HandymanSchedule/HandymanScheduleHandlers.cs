using HandymanServices.Application.Features.HandymanSchedule.Commands;
using HandymanServices.Application.Features.HandymanSchedule.Queries;
using HandymanServices.Infrastructure.Persistence;
using HandymanServices.Infrastructure.Persistence.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Features.HandymanSchedule;

public class GetScheduleHandler : IRequestHandler<GetScheduleQuery, object>
{
    private readonly HandymanDbContext _db;
    public GetScheduleHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(GetScheduleQuery request, CancellationToken cancellationToken)
    {
        var schedule = await _db.HandyManSchedules
            .Where(s => s.HandymanId == request.HandymanId)
            .Select(s => new
            {
                s.HandymanScheduleId,
                s.HandymanId,
                s.DayId,
                DayName = s.Day != null ? s.Day.DayName : null,
                s.SlotId,
                SlotStart = s.Slot != null ? s.Slot.SlotStart : null,
                SlotEnd = s.Slot != null ? s.Slot.SlotEnd : null,
                s.Status
            })
            .OrderBy(s => s.DayId)
            .ThenBy(s => s.SlotId)
            .ToListAsync(cancellationToken);

        return new { success = true, handyman_id = request.HandymanId, count = schedule.Count, schedule };
    }
}

public class AddScheduleSlotHandler : IRequestHandler<AddScheduleSlotCommand, object>
{
    private readonly HandymanDbContext _db;
    public AddScheduleSlotHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(AddScheduleSlotCommand request, CancellationToken cancellationToken)
    {
        var handymanExists = await _db.Handymen.AnyAsync(h => h.HandymanId == request.HandymanId, cancellationToken);
        if (!handymanExists)
            return new { success = false, message = "Handyman not found" };

        var alreadyExists = await _db.HandyManSchedules
            .AnyAsync(s => s.HandymanId == request.HandymanId && s.DayId == request.DayId && s.SlotId == request.SlotId, cancellationToken);
        if (alreadyExists)
            return new { success = false, message = "Schedule slot already exists" };

        var slot = new HandyManSchedule
        {
            HandymanId = request.HandymanId,
            DayId = request.DayId,
            SlotId = request.SlotId,
            Status = 1
        };
        _db.HandyManSchedules.Add(slot);
        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Schedule slot added", schedule_id = slot.HandymanScheduleId };
    }
}

public class UpdateScheduleHandler : IRequestHandler<UpdateScheduleCommand, object>
{
    private readonly HandymanDbContext _db;
    public UpdateScheduleHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(UpdateScheduleCommand request, CancellationToken cancellationToken)
    {
        var schedule = await _db.HandyManSchedules.FindAsync(new object[] { request.ScheduleId }, cancellationToken);
        if (schedule == null)
            return new { success = false, message = "Schedule not found" };

        if (request.Status.HasValue) schedule.Status = request.Status;

        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Schedule updated" };
    }
}

public class DeleteScheduleHandler : IRequestHandler<DeleteScheduleCommand, object>
{
    private readonly HandymanDbContext _db;
    public DeleteScheduleHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(DeleteScheduleCommand request, CancellationToken cancellationToken)
    {
        var schedule = await _db.HandyManSchedules.FindAsync(new object[] { request.ScheduleId }, cancellationToken);
        if (schedule == null)
            return new { success = false, message = "Schedule not found" };

        _db.HandyManSchedules.Remove(schedule);
        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Schedule deleted" };
    }
}
