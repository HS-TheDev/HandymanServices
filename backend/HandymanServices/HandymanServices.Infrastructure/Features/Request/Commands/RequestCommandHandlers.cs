using HandymanServices.Application.Features.Request.Commands;
using HandymanServices.Infrastructure.Persistence;
using HandymanServices.Infrastructure.Persistence.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Features.Request.Commands;

public class SendServiceRequestHandler : IRequestHandler<SendServiceRequestCommand, object>
{
    private readonly HandymanDbContext _db;
    public SendServiceRequestHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(SendServiceRequestCommand request, CancellationToken cancellationToken)
    {
        using var transaction = await _db.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            var firstSub = await _db.SubServices
                .FirstOrDefaultAsync(s => s.SubServiceId == request.SubServiceIds.FirstOrDefault(), cancellationToken);
            string serviceId = firstSub?.ServiceId?.ToString() ?? "0";

            var newReq = new Persistence.Entities.Request
            {
                CustomerId = request.CustomerId,
                HandymanId = request.HandymanId,
                ServiceId = serviceId,
                Status = "ReqPending",
                VisitingDate = DateOnly.FromDateTime(request.VisitingDate),
                ReqTime = DateTime.Now,
                TotalHours = (int?)request.TotalHours,
                Locationlat = request.Locationlat,
                Locationlong = request.Locationlong
            };

            _db.Requests.Add(newReq);
            await _db.SaveChangesAsync(cancellationToken);

            int reqId = newReq.ReqId;

            foreach (var subId in request.SubServiceIds)
            {
                var sub = await _db.SubServices.FirstOrDefaultAsync(s => s.SubServiceId == subId, cancellationToken);
                decimal basePrice = sub?.BasePrice ?? 0;

                var handymanService = await _db.HandyManServices
                    .FirstOrDefaultAsync(hs => hs.HandymanId == request.HandymanId && hs.SubServiceId == subId, cancellationToken);
                decimal handymanPrice = handymanService?.Price ?? basePrice;

                decimal offeredPrice = (request.OfferedPrices?.ContainsKey(subId) == true)
                    ? request.OfferedPrices[subId]
                    : handymanPrice;

                _db.RequestSubServices.Add(new RequestSubService
                {
                    ReqId = reqId,
                    SubId = subId,
                    RequestSubserviceprice = handymanPrice,
                    OfferedPrice = offeredPrice
                });
            }

            foreach (var slot in request.ScheduleDates)
            {
                _db.RequestData.Add(new RequestDatum
                {
                    ReqId = reqId,
                    ServiceDate = DateOnly.TryParse(slot.Date, out var d) ? d : DateOnly.MinValue,
                    DayId = slot.DayId,
                    SlotId = slot.SlotId
                });
            }

            await _db.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            return new { success = true, reqId, message = "Request sent successfully" };
        }
        catch
        {
            await transaction.RollbackAsync(cancellationToken);
            throw;
        }
    }
}

public class AcceptRequestHandler : IRequestHandler<AcceptRequestCommand, object>
{
    private readonly HandymanDbContext _db;
    public AcceptRequestHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(AcceptRequestCommand request, CancellationToken cancellationToken)
    {
        var req = await _db.Requests.FirstOrDefaultAsync(r => r.ReqId == request.ReqId, cancellationToken);
        if (req == null) return new { success = false, message = "Request not found" };
        req.Status = "Schedule";
        req.HandymanId = request.HandymanId;

        var offeredPrices = await _db.RequestSubServices
            .Where(rss => rss.ReqId == request.ReqId && rss.OfferedPrice.HasValue)
            .ToListAsync(cancellationToken);

        foreach (var rss in offeredPrices)
            if (rss.OfferedPrice.HasValue)
                rss.RequestSubserviceprice = rss.OfferedPrice;

        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Request accepted" };
    }
}

public class DeleteRequestHandler : IRequestHandler<DeleteRequestCommand, object>
{
    private readonly HandymanDbContext _db;
    public DeleteRequestHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(DeleteRequestCommand request, CancellationToken cancellationToken)
    {
        var req = await _db.Requests.FirstOrDefaultAsync(r => r.ReqId == request.ReqId, cancellationToken);
        if (req == null) return new { success = false, message = "Request not found" };
        req.Status = "Cancelled";
        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Request deleted" };
    }
}

public class UpdateRequestStatusHandler : IRequestHandler<UpdateRequestStatusCommand, object>
{
    private readonly HandymanDbContext _db;
    public UpdateRequestStatusHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(UpdateRequestStatusCommand request, CancellationToken cancellationToken)
    {
        var req = await _db.Requests.FirstOrDefaultAsync(r => r.ReqId == request.ReqId, cancellationToken);
        if (req == null) return new { success = false, message = "Request not found" };
        req.Status = request.Status;
        if (request.RescheduleBy != null) req.RescheduleBy = request.RescheduleBy;
        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = $"Status updated to {request.Status}" };
    }
}
