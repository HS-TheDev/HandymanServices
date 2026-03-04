using HandymanServices.Application.Features.Customer.Queries.GetAvailableHandymen;
using HandymanServices.Application.Interfaces;
using HandymanServices.Infrastructure.Persistence;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Features.Customer.Queries.GetAvailableHandymen;

public class GetAvailableHandymenHandler : IRequestHandler<GetAvailableHandymenQuery, object>
{
    private readonly HandymanDbContext _db;
    private readonly IGeoService _geo;
    private readonly IImageService _image;
    private readonly IPricingService _pricing;
    private readonly IAvailabilityService _availability;

    public GetAvailableHandymenHandler(
        HandymanDbContext db,
        IGeoService geo,
        IImageService image,
        IPricingService pricing,
        IAvailabilityService availability)
    {
        _db = db; _geo = geo; _image = image; _pricing = pricing; _availability = availability;
    }

    public async Task<object> Handle(GetAvailableHandymenQuery request, CancellationToken cancellationToken)
    {
        DateTime currentDateTime = DateTime.Now;
        decimal hoursPerSlot = 1m;

        var favoriteHandymanIds = await _db.FavoriteHandymen
            .Where(f => f.CustomerId == request.CustomerId)
            .Select(f => f.HandymanId)
            .ToListAsync(cancellationToken);

        var allHandymen = await _db.HandyManServices
            .Where(x => x.SubServiceId.HasValue && request.SubServiceIds.Contains(x.SubServiceId.Value))
            .Select(x => x.HandymanId)
            .Distinct()
            .ToListAsync(cancellationToken);

        if (allHandymen.Count == 0)
        {
            return new
            {
                Message = "No matching handymen found.",
                Handymen = new List<object>(),
                CurrentDate = currentDateTime.ToString("yyyy-MM-dd"),
                CurrentTime = currentDateTime.ToString("hh:mm:ss tt"),
                RequestedStartDate = request.StartDate.ToString("yyyy-MM-dd"),
                BusyHandymanCount = 0,
                PeakLevel = "Normal"
            };
        }

        var busyHandymanCount = await _db.Requests
            .Where(r => allHandymen.Contains(r.HandymanId!.Trim()) &&
                       (r.Status!.Trim().ToLower() == "schedule" || r.Status.Trim().ToLower() == "ongoing"))
            .Select(r => r.HandymanId!.Trim())
            .Distinct()
            .CountAsync(cancellationToken);

        var pricingResult = _pricing.Calculate(busyHandymanCount, request.IsUrgent);

        var requestedSlots = request.ScheduleDates
            .Select(s => new RequestedSlot { DayId = s.DayId, SlotId = s.SlotId })
            .ToList();

        var availableHandymen = new List<HandymanAvailabilityResult>();
        var debugInfo = new List<string>();

        foreach (var handymanId in allHandymen)
        {
            var avail = _availability.CalculateHandymanAvailability(
                handymanId, requestedSlots, request.StartDate,
                request.TotalHours, request.SubServiceIds, hoursPerSlot, request.IsOutOfRegular);

            if (avail != null && avail.AvailableSlots.Count > 0)
            {
                availableHandymen.Add(avail);
                debugInfo.Add($"Handyman {handymanId}: Available");
            }
            else
            {
                debugInfo.Add($"Handyman {handymanId}: Not available");
            }
        }

        if (availableHandymen.Count == 0)
        {
            return new
            {
                Message = "No available handymen.",
                Handymen = new List<object>(),
                Debug = debugInfo,
                BusyHandymanCount = busyHandymanCount,
                IsPeakHours = pricingResult.IsPeakHours,
                PeakLevel = pricingResult.PeakLevelDisplay,
                PeakHoursMultiplier = pricingResult.PeakHoursMultiplier,
                IsUrgent = request.IsUrgent,
                UrgentMultiplier = pricingResult.UrgentMultiplier,
                TotalMultiplier = pricingResult.TotalMultiplier
            };
        }

        List<string> handymanOutOfRegular = new();
        if (request.IsOutOfRegular)
        {
            foreach (var slot in request.ScheduleDates)
            {
                var ids = await (from h in _db.Handymen
                                 join sh in _db.HandyManSchedules on h.HandymanId equals sh.HandymanId
                                 where sh.SlotId == slot.SlotId && sh.DayId == slot.DayId && sh.Status == 1
                                 select h.HandymanId).Distinct().ToListAsync(cancellationToken);
                handymanOutOfRegular.AddRange(ids);
            }
        }

        var finalList = new List<object>();
        var filteringReasons = new List<string>();
        int displayId = 1;

        foreach (var handymanAvail in availableHandymen)
        {
            var handyman = await _db.Handymen.FirstOrDefaultAsync(h => h.HandymanId == handymanAvail.HandymanId, cancellationToken);
            if (handyman == null) { filteringReasons.Add($"Handyman {handymanAvail.HandymanId}: No record found"); continue; }

            var user = await _db.Users.FirstOrDefaultAsync(u => u.UserId == handyman.UserId, cancellationToken);
            if (user == null) { filteringReasons.Add($"Handyman {handymanAvail.HandymanId}: No user record"); continue; }
            if (!user.Locationlat.HasValue || !user.Locationlong.HasValue) { filteringReasons.Add($"Handyman {handymanAvail.HandymanId}: Missing location"); continue; }

            double distance = _geo.CalculateDistanceKm(request.Lat, request.Lng, user.Locationlat.Value, user.Locationlong.Value);
            if (handyman.Radius.HasValue && distance > handyman.Radius.Value)
            {
                filteringReasons.Add($"Handyman {handymanAvail.HandymanId}: Outside radius ({distance:F2} km)");
                continue;
            }

            var providedServices = await (from hs in _db.HandyManServices
                                          join ss in _db.SubServices on hs.SubServiceId equals ss.SubServiceId
                                          where hs.HandymanId == handymanAvail.HandymanId &&
                                                hs.SubServiceId.HasValue &&
                                                request.SubServiceIds.Contains(hs.SubServiceId.Value)
                                          select new
                                          {
                                              ss.SubServiceId,
                                              ss.SubServiceName,
                                              basePricePerHour = hs.Price ?? 0
                                          }).ToListAsync(cancellationToken);

            var pricedServices = providedServices.Select(x => new
            {
                sub_service_id = x.SubServiceId,
                sub_service_name = x.SubServiceName,
                orignalPrice = (decimal)x.basePricePerHour * pricingResult.PeakHoursMultiplier,
                finalPrice = (decimal)(request.IsUrgent ? x.basePricePerHour * 2 : x.basePricePerHour) * pricingResult.PeakHoursMultiplier
            }).ToList();

            if (!pricedServices.Any()) continue;

            var imageData = _image.GetProfileImageBase64(user.Userimage);
            var experienceYears = await _db.HandymanCertifications
                .Where(c => c.HandymanId == handyman.HandymanId)
                .SumAsync(c => (int?)c.ExperienceYear, cancellationToken) ?? 0;

            bool isFavorite = favoriteHandymanIds.Contains(handyman.HandymanId);
            bool notIsRegular = request.IsOutOfRegular && !handymanOutOfRegular.Contains(handyman.HandymanId);

            decimal baseTotalPrice = pricedServices.Sum(s => s.orignalPrice);
            decimal finalTotalPrice = pricedServices.Sum(s => s.finalPrice);

            if (request.IsOutOfRegular) { baseTotalPrice *= 2; finalTotalPrice *= 2; }
            if (isFavorite) { baseTotalPrice += 200; finalTotalPrice += 200; }

            finalList.Add(new
            {
                id = displayId++,
                userId = handyman.UserId,
                handymanId = handyman.HandymanId,
                name = $"{user.Fname} {user.Lname}",
                rating = handyman.Rating,
                experienceYears,
                distance = Math.Round(distance, 2),
                radius = handyman.Radius ?? 0,
                baseTotalPrice,
                totalPrice = finalTotalPrice,
                isPeakHoursPricing = pricingResult.IsPeakHours,
                peakHoursMultiplier = pricingResult.PeakHoursMultiplier,
                peakLevel = pricingResult.PeakLevelDisplay,
                isUrgent = request.IsUrgent,
                urgentMultiplier = pricingResult.UrgentMultiplier,
                totalMultiplier = pricingResult.TotalMultiplier,
                totalDaysRequired = handymanAvail.TotalDaysRequired,
                scheduledDates = handymanAvail.ScheduledDates,
                imageContentType = imageData.ContentType,
                image = imageData.Base64Image,
                imagePath = user.Userimage,
                subservices = pricedServices,
                providesAllServices = true,
                isFavorite,
                isRegularNot = notIsRegular
            });
        }

        return new
        {
            CurrentDate = currentDateTime.ToString("yyyy-MM-dd"),
            CurrentTime = currentDateTime.ToString("hh:mm:ss tt"),
            RequestedStartDate = request.StartDate.ToString("yyyy-MM-dd"),
            RequestedStartTime = request.StartDate.ToString("hh:mm:ss tt"),
            BusyHandymanCount = busyHandymanCount,
            IsPeakHours = pricingResult.IsPeakHours,
            PeakLevel = pricingResult.PeakLevelDisplay,
            PeakHoursMultiplier = pricingResult.PeakHoursMultiplier,
            PeakHoursThreshold = "5 handymen = 1.5x, 10+ handymen = 2x",
            IsUrgent = request.IsUrgent,
            UrgentMultiplier = pricingResult.UrgentMultiplier,
            TotalMultiplier = pricingResult.TotalMultiplier,
            ReceivedCustomerID = request.CustomerId,
            ReceivedSubServices = request.SubServiceIds,
            TotalHours = request.TotalHours,
            StartDate = request.StartDate.ToString("yyyy-MM-dd"),
            RequestedSlots = request.ScheduleDates,
            CustomerLocation = new { request.Lat, request.Lng },
            TotalHandymenFound = allHandymen.Count,
            AvailableHandymenCount = availableHandymen.Count,
            FilteredHandymenCount = finalList.Count,
            FilteringReasons = filteringReasons,
            DebugInfo = debugInfo,
            Handymen = finalList.OrderBy(h => ((dynamic)h).totalDaysRequired).ThenBy(h => ((dynamic)h).distance).ToList()
        };
    }
}
