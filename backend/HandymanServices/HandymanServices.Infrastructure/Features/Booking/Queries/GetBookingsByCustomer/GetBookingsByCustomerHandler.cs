using HandymanServices.Application.Features.Booking.Queries.GetBookingsByCustomer;
using HandymanServices.Application.Interfaces;
using HandymanServices.Infrastructure.Persistence;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Features.Booking.Queries.GetBookingsByCustomer;

public class GetBookingsByCustomerHandler : IRequestHandler<GetBookingsByCustomerQuery, object>
{
    private readonly HandymanDbContext _db;
    private readonly IImageService _image;

    public GetBookingsByCustomerHandler(HandymanDbContext db, IImageService image)
    {
        _db = db; _image = image;
    }

    public async Task<object> Handle(GetBookingsByCustomerQuery request, CancellationToken cancellationToken)
    {
        var requests = await _db.Requests
            .Where(r => r.CustomerId == request.CustomerId &&
                       (r.Status!.ToLower() == "schedule" || r.Status.ToLower() == "ongoing" || r.Status.ToLower() == "completed"))
            .OrderByDescending(r => r.ReqId)
            .ToListAsync(cancellationToken);

        if (!requests.Any())
            return new List<object>();

        var requestIds = requests.Select(r => r.ReqId).ToList();
        var handymanIds = requests.Select(r => r.HandymanId).Distinct().ToList();

        var alSubservices = await (from rss in _db.RequestSubServices
                                   join ss in _db.SubServices on rss.SubId equals ss.SubServiceId
                                   where requestIds.Contains(rss.ReqId)
                                   select new { rss.ReqId, ss.SubServiceName, price = rss.RequestSubserviceprice ?? 0 })
                                   .ToListAsync(cancellationToken);

        var subLookup = alSubservices.GroupBy(s => s.ReqId).ToDictionary(g => g.Key, g => g.ToList());

        var allRdSlots = await (from rd in _db.RequestData
                                join ss in _db.ScheduleSlots on rd.SlotId equals ss.SlotId into sg
                                from slot in sg.DefaultIfEmpty()
                                where requestIds.Contains(rd.ReqId)
                                orderby rd.ServiceDate, rd.SlotId
                                select new { rd.ReqId, rd.ServiceDate, rd.SlotId, StartTime = slot != null ? slot.SlotStart : "N/A", EndTime = slot != null ? slot.SlotEnd : "N/A" })
                                .ToListAsync(cancellationToken);

        var rdLookup = allRdSlots.GroupBy(rd => rd.ReqId).ToDictionary(g => g.Key, g => g.ToList());

        var handymanUsers = await (from h in _db.Handymen
                                   join u in _db.Users on h.UserId equals u.UserId
                                   where handymanIds.Contains(h.HandymanId)
                                   select new { h.HandymanId, u.Fname, u.Lname, u.Userimage, h.Rating })
                                   .ToListAsync(cancellationToken);

        var handymanLookup = handymanUsers.ToDictionary(h => h.HandymanId ?? "");

        var ratings = await _db.Ratings
            .Where(r => r.ReqId.HasValue && requestIds.Contains(r.ReqId.Value))
            .ToDictionaryAsync(r => r.ReqId!.Value, cancellationToken);

        var result = requests.Select(r =>
        {
            var subs = subLookup.ContainsKey(r.ReqId) ? subLookup[r.ReqId].Select(s => new { name = s.SubServiceName, price = s.price }).ToList<object>() : new List<object>();
            decimal totalPrice = subLookup.ContainsKey(r.ReqId) ? subLookup[r.ReqId].Sum(s => s.price) : 0;

            var slots = rdLookup.ContainsKey(r.ReqId)
                ? rdLookup[r.ReqId].GroupBy(rd => rd.ServiceDate).Select(dg => new
                {
                    date = dg.Key.ToString("yyyy-MM-dd"),
                    slots = dg.Select(rd => new { startTime = rd.StartTime, endTime = rd.EndTime, slot_id = rd.SlotId }).ToList()
                }).ToList<object>()
                : new List<object>();

            handymanLookup.TryGetValue(r.HandymanId ?? "", out var hmUser);
            var imageData = _image.GetProfileImageBase64(hmUser?.Userimage);
            var rating = ratings.ContainsKey(r.ReqId) ? ratings[r.ReqId] : null;

            return (object)new
            {
                id = r.ReqId,
                status = r.Status,
                subservices = subs,
                dateTimeSlots = slots,
                totalPrice,
                location = $"{r.Locationlat},{r.Locationlong}",
                handyman = new
                {
                    HandymanId = r.HandymanId,
                    name = hmUser != null ? $"{hmUser.Fname} {hmUser.Lname}" : "Unknown",
                    rating = hmUser?.Rating,
                    imageBase64 = imageData.Base64Image,
                    imageContentType = imageData.ContentType
                },
                isRated = rating?.CustomerRating != null,
                handymanRating = rating?.HandymanRating,
                customerRating = rating?.CustomerRating,
                rescheduleBy = r.RescheduleBy
            };
        }).ToList();

        return result;
    }
}
