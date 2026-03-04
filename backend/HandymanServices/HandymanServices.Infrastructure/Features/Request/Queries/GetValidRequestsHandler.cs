using HandymanServices.Application.Features.Request.Queries;
using HandymanServices.Infrastructure.Persistence;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Features.Request.Queries;

public class GetValidRequestsHandler : IRequestHandler<GetValidRequestsQuery, object>
{
    private readonly HandymanDbContext _db;
    public GetValidRequestsHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(GetValidRequestsQuery request, CancellationToken cancellationToken)
    {
        DateTime now = DateTime.Now;
        DateTime validSince = now.AddMinutes(-60);

        // Expire old pending requests
        var expiredRequests = await _db.Requests
            .Where(r => r.Status == "ReqPending" && r.ReqTime < validSince)
            .ToListAsync(cancellationToken);

        foreach (var req in expiredRequests)
        {
            var subservices = _db.RequestSubServices.Where(rs => rs.ReqId == req.ReqId).ToList();
            _db.RequestSubServices.RemoveRange(subservices);

            var requestData = _db.RequestData.Where(rd => rd.ReqId == req.ReqId).ToList();
            _db.RequestData.RemoveRange(requestData);

            _db.Requests.Remove(req);
        }
        await _db.SaveChangesAsync(cancellationToken);

        // Fetch valid pending requests for this handyman
        var validRequests = await _db.Requests
            .Where(r => r.Status == "ReqPending" &&
                        r.ReqTime >= validSince &&
                        r.HandymanId == request.HandymanId)
            .OrderByDescending(r => r.ReqId)
            .ToListAsync(cancellationToken);

        var reqIds = validRequests.Select(r => r.ReqId).ToList();

        var allRequestData = await (from rd in _db.RequestData
                                    join ss in _db.ScheduleSlots on rd.SlotId equals ss.SlotId into slotGroup
                                    from slot in slotGroup.DefaultIfEmpty()
                                    where reqIds.Contains(rd.ReqId)
                                    orderby rd.ServiceDate, rd.SlotId
                                    select new
                                    {
                                        rd.ReqId,
                                        rd.ServiceDate,
                                        rd.SlotId,
                                        StartTime = slot != null ? slot.SlotStart : "N/A",
                                        EndTime = slot != null ? slot.SlotEnd : "N/A"
                                    }).ToListAsync(cancellationToken);

        var requestDataLookup = allRequestData
            .GroupBy(rd => rd.ReqId)
            .ToDictionary(g => g.Key, g => g.ToList());

        var allSubservices = await (from rss in _db.RequestSubServices
                                    join sub in _db.SubServices on rss.SubId equals sub.SubServiceId
                                    where reqIds.Contains(rss.ReqId)
                                    select new
                                    {
                                        rss.ReqId,
                                        sub.SubServiceName,
                                        sub.SubServiceId,
                                        OriginalPrice = rss.RequestSubserviceprice,
                                        OfferedPrice = rss.OfferedPrice
                                    }).ToListAsync(cancellationToken);

        var subservicesLookup = allSubservices
            .GroupBy(s => s.ReqId)
            .ToDictionary(g => g.Key, g => g.ToList());

        var customerIds = validRequests.Select(r => r.CustomerId).Distinct().ToList();
        var customerUsers = await (from c in _db.Customers
                                   join u in _db.Users on c.UserId equals u.UserId
                                   where customerIds.Contains(c.CustomerId)
                                   select new
                                   {
                                       c.CustomerId,
                                       FullName = u.Fname + " " + u.Lname,
                                       u.Userimage
                                   }).ToDictionaryAsync(x => x.CustomerId, cancellationToken);

        var result = validRequests.Select(r =>
        {
            var dateTimeSlots = new List<object>();
            if (requestDataLookup.ContainsKey(r.ReqId))
            {
                dateTimeSlots = requestDataLookup[r.ReqId]
                    .GroupBy(rd => rd.ServiceDate)
                    .Select(dg => (object)new
                    {
                        date = dg.Key.ToString("yyyy-MM-dd"),
                        slots = dg.Select(rd => new
                        {
                            startTime = rd.StartTime,
                            endTime = rd.EndTime
                        }).ToList()
                    }).ToList();
            }

            DateTime expiry = (r.ReqTime ?? now).AddMinutes(15);
            TimeSpan remaining = expiry - now;
            string remainingTime = remaining.TotalSeconds > 0
                ? $"{remaining.Minutes:D2}:{remaining.Seconds:D2}"
                : "00:00";

            var subservices = subservicesLookup.ContainsKey(r.ReqId)
                ? subservicesLookup[r.ReqId].Select(s => new
                  {
                      name = s.SubServiceName,
                      subId = s.SubServiceId,
                      originalPrice = s.OriginalPrice,
                      offeredPrice = s.OfferedPrice
                  }).Cast<object>().ToList()
                : new List<object>();

            string location = r.Locationlat.HasValue && r.Locationlong.HasValue
                ? $"{r.Locationlat.Value},{r.Locationlong.Value}"
                : "Location not available";

            customerUsers.TryGetValue(r.CustomerId ?? "", out var cu);

            return (object)new
            {
                id = r.ReqId,
                servicename = r.ServiceId ?? "",
                subservices,
                dateTimeSlots,
                location,
                remainingTime,
                status = r.Status,
                user = new
                {
                    name = cu?.FullName ?? "Unknown",
                    img = cu?.Userimage ?? "https://randomuser.me/api/portraits/lego/1.jpg"
                }
            };
        }).ToList();

        return result;
    }
}
