using HandymanServices.Application.Features.Request.Commands;
using HandymanServices.Infrastructure.Persistence;
using HandymanServices.Infrastructure.Persistence.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Features.Request.Commands;

public class UpdateRequestSlotsHandler : IRequestHandler<UpdateRequestSlotsCommand, object>
{
    private readonly HandymanDbContext _db;
    public UpdateRequestSlotsHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(UpdateRequestSlotsCommand request, CancellationToken cancellationToken)
    {
        var req = await _db.Requests.FirstOrDefaultAsync(r => r.ReqId == request.ReqId, cancellationToken);
        if (req == null) return new { success = false, message = "Request not found" };

        int addedCount = 0;
        foreach (var slot in request.Slots)
        {
            // day_id: Sunday=1, Monday=2, ..., Saturday=7
            int dayId = (int)slot.ServiceDate.DayOfWeek + 1;
            DateOnly serviceDate = DateOnly.FromDateTime(slot.ServiceDate);

            var existing = await _db.RequestData.FirstOrDefaultAsync(
                rd => rd.ReqId == request.ReqId &&
                      rd.ServiceDate == serviceDate &&
                      rd.SlotId == slot.SlotId &&
                      rd.DayId == dayId, cancellationToken);

            if (existing == null)
            {
                _db.RequestData.Add(new RequestDatum
                {
                    ReqId = request.ReqId,
                    ServiceDate = serviceDate,
                    SlotId = slot.SlotId,
                    DayId = dayId
                });
                addedCount++;
            }
        }

        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = $"Slots added successfully", addedCount };
    }
}
