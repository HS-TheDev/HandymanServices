using HandymanServices.Application.Features.Customer.Queries.GetHandymenForContract;
using HandymanServices.Application.Interfaces;
using HandymanServices.Infrastructure.Persistence;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Features.Customer.Queries.GetHandymenForContract;

public class GetHandymenForContractHandler : IRequestHandler<GetHandymenForContractQuery, object>
{
    private readonly HandymanDbContext _db;
    private readonly IGeoService _geo;
    private readonly IImageService _image;
    private readonly IPricingService _pricing;

    public GetHandymenForContractHandler(HandymanDbContext db, IGeoService geo, IImageService image, IPricingService pricing)
    {
        _db = db; _geo = geo; _image = image; _pricing = pricing;
    }

    public async Task<object> Handle(GetHandymenForContractQuery request, CancellationToken cancellationToken)
    {
        DateTime currentDateTime = DateTime.Now;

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
            return new
            {
                Message = "No matching handymen found.",
                Handymen = new List<object>(),
                BusyHandymanCount = 0,
                PeakLevel = "Normal"
            };

        var busyHandymanCount = await _db.Requests
            .Where(r => allHandymen.Contains(r.HandymanId!.Trim()) &&
                       (r.Status!.Trim().ToLower() == "schedule" || r.Status.Trim().ToLower() == "ongoing"))
            .Select(r => r.HandymanId!.Trim())
            .Distinct()
            .CountAsync(cancellationToken);

        var pricingResult = _pricing.Calculate(busyHandymanCount, request.IsUrgent);

        var allAvailabilities = new List<ContractAvailability>();
        var debugInfo = new List<string>();

        foreach (var handymanId in allHandymen)
        {
            var avail = await CheckContractAvailabilityAsync(handymanId, request.StartDate, request.EndDate, cancellationToken);
            allAvailabilities.Add(avail);
            debugInfo.Add($"Handyman {handymanId}: {avail.AvailabilityPercentage}% available, {avail.ConflictDays} conflicts");
        }

        var finalList = new List<object>();
        int displayId = 1;
        var filteringReasons = new List<string>();

        foreach (var avail in allAvailabilities)
        {
            var handyman = await _db.Handymen.FirstOrDefaultAsync(h => h.HandymanId == avail.HandymanId, cancellationToken);
            if (handyman == null) { filteringReasons.Add($"Handyman {avail.HandymanId}: No record"); continue; }

            var user = await _db.Users.FirstOrDefaultAsync(u => u.UserId == handyman.UserId, cancellationToken);
            if (user == null || !user.Locationlat.HasValue || !user.Locationlong.HasValue) { filteringReasons.Add($"Handyman {avail.HandymanId}: Missing data"); continue; }

            double distance = _geo.CalculateDistanceKm(request.Lat, request.Lng, user.Locationlat.Value, user.Locationlong.Value);
            if (handyman.Radius.HasValue && distance > handyman.Radius.Value) { filteringReasons.Add($"Handyman {avail.HandymanId}: Outside radius"); continue; }

            var services = await (from hs in _db.HandyManServices
                                  join ss in _db.SubServices on hs.SubServiceId equals ss.SubServiceId
                                  where hs.HandymanId == avail.HandymanId && hs.SubServiceId.HasValue && request.SubServiceIds.Contains(hs.SubServiceId.Value)
                                  select new { ss.SubServiceId, ss.SubServiceName, basePricePerHour = hs.Price ?? 0 })
                                  .ToListAsync(cancellationToken);

            if (!services.Any()) { filteringReasons.Add($"Handyman {avail.HandymanId}: No matching services"); continue; }

            var pricedServices = services.Select(s => new
            {
                sub_id = s.SubServiceId,
                name = s.SubServiceName,
                basePricePerHour = s.basePricePerHour,
                pricePerHour = s.basePricePerHour * pricingResult.TotalMultiplier
            }).ToList();

            var imageData = _image.GetProfileImageBase64(user.Userimage);
            var expYears = await _db.HandymanCertifications
                .Where(c => c.HandymanId == handyman.HandymanId)
                .SumAsync(c => (int?)c.ExperienceYear, cancellationToken) ?? 0;

            bool isFavorite = favoriteHandymanIds.Contains(handyman.HandymanId);

            finalList.Add(new
            {
                id = displayId++,
                userId = handyman.UserId,
                handymanId = handyman.HandymanId,
                name = $"{user.Fname} {user.Lname}",
                rating = handyman.Rating,
                experienceYears = expYears,
                distance = Math.Round(distance, 2),
                radius = handyman.Radius ?? 0,
                baseServicePrice = pricedServices.Sum(s => s.basePricePerHour),
                finalServicePrice = pricedServices.Sum(s => s.pricePerHour),
                isPeakHoursPricing = pricingResult.IsPeakHours,
                peakHoursMultiplier = pricingResult.PeakHoursMultiplier,
                peakLevel = pricingResult.PeakLevelDisplay,
                isUrgent = request.IsUrgent,
                urgentMultiplier = pricingResult.UrgentMultiplier,
                totalMultiplier = pricingResult.TotalMultiplier,
                contractDuration = request.TotalDays,
                startDate = request.StartDate.ToString("yyyy-MM-dd"),
                endDate = request.EndDate.ToString("yyyy-MM-dd"),
                conflictDays = avail.ConflictDays,
                availabilityPercentage = avail.AvailabilityPercentage,
                isFullyAvailable = avail.IsFullyAvailable,
                busyDates = avail.BusyDates,
                availableDates = avail.AvailableDates,
                imageContentType = imageData.ContentType,
                image = imageData.Base64Image,
                imagePath = user.Userimage,
                subservices = pricedServices,
                providesAllServices = true,
                isFavorite,
                contractType = request.ContractType
            });
        }

        return new
        {
            CurrentDate = currentDateTime.ToString("yyyy-MM-dd"),
            CurrentTime = currentDateTime.ToString("hh:mm:ss tt"),
            RequestedStartDate = request.StartDate.ToString("yyyy-MM-dd"),
            RequestedEndDate = request.EndDate.ToString("yyyy-MM-dd"),
            ContractDuration = request.TotalDays,
            BusyHandymanCount = busyHandymanCount,
            IsPeakHours = pricingResult.IsPeakHours,
            PeakLevel = pricingResult.PeakLevelDisplay,
            PeakHoursMultiplier = pricingResult.PeakHoursMultiplier,
            PeakHoursThreshold = "5 handymen = 1.5x, 10+ = 2x",
            IsUrgent = request.IsUrgent,
            UrgentMultiplier = pricingResult.UrgentMultiplier,
            TotalMultiplier = pricingResult.TotalMultiplier,
            TotalHandymenFound = allHandymen.Count,
            AvailableHandymenCount = allAvailabilities.Count(h => h.IsFullyAvailable),
            PartiallyAvailableCount = allAvailabilities.Count(h => !h.IsFullyAvailable && h.AvailabilityPercentage > 0),
            FilteredHandymenCount = finalList.Count,
            FilteringReasons = filteringReasons,
            DebugInfo = debugInfo,
            ContractType = request.ContractType,
            Handymen = finalList.OrderByDescending(h => ((dynamic)h).availabilityPercentage).ThenBy(h => ((dynamic)h).distance).ToList()
        };
    }

    private async Task<ContractAvailability> CheckContractAvailabilityAsync(string handymanId, DateTime startDate, DateTime endDate, CancellationToken ct)
    {
        var busyDates = new List<BusyDateInfo>();
        var availableDates = new List<string>();
        DateTime now = DateTime.Now;

        for (DateTime date = startDate; date <= endDate; date = date.AddDays(1))
        {
            if (date.Date < now.Date) continue;

            var busySlots = await (from rd in _db.RequestData
                                   join r in _db.Requests on rd.ReqId equals r.ReqId
                                   join slot in _db.ScheduleSlots on rd.SlotId equals slot.SlotId
                                   where rd.ServiceDate.ToDateTime(TimeOnly.MinValue).Date == date.Date &&
                                         r.HandymanId!.Trim() == handymanId.Trim() &&
                                         (r.Status!.Trim().ToLower() == "schedule" || r.Status.Trim().ToLower() == "ongoing")
                                   select new BusySlotInfo
                                   {
                                       SlotId = rd.SlotId,
                                       SlotTime = slot.SlotStart + " - " + slot.SlotEnd,
                                       DayId = rd.DayId,
                                       RequestStatus = r.Status
                                   }).ToListAsync(ct);

            if (busySlots.Any())
                busyDates.Add(new BusyDateInfo { Date = date.ToString("yyyy-MM-dd"), BusySlots = busySlots });
            else
                availableDates.Add(date.ToString("yyyy-MM-dd"));
        }

        int totalDays = (int)(endDate - startDate).TotalDays + 1;
        int conflictDays = busyDates.Count;
        decimal availPct = totalDays > 0 ? Math.Round(((decimal)(totalDays - conflictDays) / totalDays) * 100, 2) : 0;

        return new ContractAvailability
        {
            HandymanId = handymanId,
            IsFullyAvailable = conflictDays == 0,
            ConflictDays = conflictDays,
            AvailabilityPercentage = availPct,
            BusyDates = busyDates,
            AvailableDates = availableDates
        };
    }
}

internal sealed class ContractAvailability
{
    public string HandymanId { get; set; } = default!;
    public bool IsFullyAvailable { get; set; }
    public int ConflictDays { get; set; }
    public decimal AvailabilityPercentage { get; set; }
    public List<BusyDateInfo> BusyDates { get; set; } = new();
    public List<string> AvailableDates { get; set; } = new();
}

internal sealed class BusyDateInfo
{
    public string Date { get; set; } = default!;
    public List<BusySlotInfo> BusySlots { get; set; } = new();
}

internal sealed class BusySlotInfo
{
    public int SlotId { get; set; }
    public string SlotTime { get; set; } = default!;
    public int? DayId { get; set; }
    public string? RequestStatus { get; set; }
}
