using HandymanServices.Application.Features.Booking.Queries.GetBookingsByHandyman;
using HandymanServices.Application.Interfaces;
using HandymanServices.Infrastructure.Persistence;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Features.Booking.Queries.GetBookingsByHandyman;

public class GetBookingsByHandymanHandler : IRequestHandler<GetBookingsByHandymanQuery, object>
{
    private readonly HandymanDbContext _db;
    private readonly IImageService _image;

    public GetBookingsByHandymanHandler(HandymanDbContext db, IImageService image)
    {
        _db = db; _image = image;
    }

    public async Task<object> Handle(GetBookingsByHandymanQuery request, CancellationToken cancellationToken)
    {
        var requests = await _db.Requests
            .Where(r => r.HandymanId == request.HandymanId &&
                       (r.Status!.ToLower() == "schedule" || r.Status.ToLower() == "ongoing" || r.Status.ToLower() == "completed"))
            .OrderByDescending(r => r.ReqId)
            .ToListAsync(cancellationToken);

        if (!requests.Any())
            return new List<object>();

        var requestIds = requests.Select(r => r.ReqId).ToList();
        var customerIds = requests.Select(r => r.CustomerId).Distinct().ToList();

        var allRequestDataWithSlots = await (from rd in _db.RequestData
                                             join ss in _db.ScheduleSlots on rd.SlotId equals ss.SlotId into slotGroup
                                             from slot in slotGroup.DefaultIfEmpty()
                                             where requestIds.Contains(rd.ReqId)
                                             orderby rd.ServiceDate, rd.SlotId
                                             select new
                                             {
                                                 rd.ReqId,
                                                 rd.ServiceDate,
                                                 rd.SlotId,
                                                 StartTime = slot != null ? slot.SlotStart : "N/A",
                                                 EndTime = slot != null ? slot.SlotEnd : "N/A"
                                             }).ToListAsync(cancellationToken);

        var requestDataLookup = allRequestDataWithSlots
            .GroupBy(rd => rd.ReqId)
            .ToDictionary(g => g.Key, g => g.ToList());

        var allSubservices = await (from rss in _db.RequestSubServices
                                    join ss in _db.SubServices on rss.SubId equals ss.SubServiceId
                                    where requestIds.Contains(rss.ReqId)
                                    select new
                                    {
                                        rss.ReqId,
                                        ss.SubServiceName,
                                        ss.SubServiceId,
                                        price = rss.RequestSubserviceprice ?? 0
                                    }).ToListAsync(cancellationToken);

        var subservicesLookup = allSubservices
            .GroupBy(s => s.ReqId)
            .ToDictionary(g => g.Key, g => g.ToList());

        var customerUsers = await (from c in _db.Customers
                                   join u in _db.Users on c.UserId equals u.UserId
                                   where customerIds.Contains(c.CustomerId)
                                   select new { c.CustomerId, u.Fname, u.Lname, u.Userimage })
                                   .ToListAsync(cancellationToken);

        var customerLookup = customerUsers.ToDictionary(c => c.CustomerId ?? "");

        var existingRatings = await _db.Ratings
            .Where(r => r.ReqId.HasValue && requestIds.Contains(r.ReqId.Value))
            .ToDictionaryAsync(r => r.ReqId!.Value, cancellationToken);

        var result = requests.Select(r =>
        {
            var reqDataList = requestDataLookup.ContainsKey(r.ReqId)
                ? requestDataLookup[r.ReqId].GroupBy(rd => rd.ServiceDate).Select(dg => new
                {
                    date = dg.Key.ToString("yyyy-MM-dd"),
                    slots = dg.Select(rd => new { startTime = rd.StartTime, endTime = rd.EndTime, slot_id = rd.SlotId }).ToList()
                }).ToList<object>()
                : new List<object>();

            var subs = subservicesLookup.ContainsKey(r.ReqId)
                ? subservicesLookup[r.ReqId].Select(s => new { name = s.SubServiceName, price = s.price }).ToList<object>()
                : new List<object>();

            decimal totalPrice = subservicesLookup.ContainsKey(r.ReqId)
                ? subservicesLookup[r.ReqId].Sum(s => s.price)
                : 0;

            customerLookup.TryGetValue(r.CustomerId ?? "", out var custUser);
            var imageData = _image.GetProfileImageBase64(custUser?.Userimage);

            var rating = existingRatings.ContainsKey(r.ReqId) ? existingRatings[r.ReqId] : null;

            return (object)new
            {
                id = r.ReqId,
                status = r.Status,
                subservices = subs,
                dateTimeSlots = reqDataList,
                totalPrice,
                location = $"{r.Locationlat},{r.Locationlong}",
                user = new
                {
                    CustomerId = r.CustomerId,
                    name = custUser != null ? $"{custUser.Fname} {custUser.Lname}" : "Unknown",
                    imageBase64 = imageData.Base64Image,
                    imageContentType = imageData.ContentType
                },
                isRated = rating?.HandymanRating != null,
                handymanRating = rating?.HandymanRating,
                customerRating = rating?.CustomerRating,
                rescheduleBy = r.RescheduleBy
            };
        }).ToList();

        return result;
    }
}
