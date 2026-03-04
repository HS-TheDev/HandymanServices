using HandymanServices.Application.Features.Handyman.Queries;
using HandymanServices.Infrastructure.Persistence;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Features.Handyman.Queries;

public class GetCertificatesByHandymanHandler : IRequestHandler<GetCertificatesByHandymanQuery, object>
{
    private readonly HandymanDbContext _db;
    public GetCertificatesByHandymanHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(GetCertificatesByHandymanQuery request, CancellationToken cancellationToken)
    {
        var handymanExists = await _db.Handymen.AnyAsync(h => h.HandymanId == request.HandymanId, cancellationToken);
        if (!handymanExists)
            return new { success = false, message = $"Handyman with id '{request.HandymanId}' not found." };

        var pendingCerts = await _db.HandymanCertifications
            .Where(c => c.HandymanId == request.HandymanId && c.Status == 1)
            .Select(c => new { c.ServiceId, c.CertificationId, ServiceName = c.Service != null ? c.Service.ServiceName : "General" })
            .ToListAsync(cancellationToken);

        var verifiedCerts = await _db.HandymanCertifications
            .Where(c => c.HandymanId == request.HandymanId && c.Status == 2)
            .Select(c => new
            {
                c.CertificationId,
                h_id = c.HandymanId,
                s_id = c.ServiceId,
                service_name = c.Service != null ? c.Service.ServiceName : (string?)null,
                institute_id = c.InstituteId,
                institute_name = c.Institute != null ? c.Institute.InstituteName : (string?)null,
                institute_ranking = c.Institute != null ? c.Institute.Ranking : (int?)null,
                c.ExperienceYear,
                c.CertificationPath,
                c.Status
            })
            .ToListAsync(cancellationToken);

        return new
        {
            message = "Certificates retrieved successfully",
            handyman_id = request.HandymanId,
            total_certifications = verifiedCerts.Count + pendingCerts.Count,
            verified_count = verifiedCerts.Count,
            pending_count = pendingCerts.Count,
            pending_messages = pendingCerts.Select(p => $"{p.ServiceName} certificate pending verification...").ToList(),
            pending_details = pendingCerts.Select(p => new { p.CertificationId, s_id = p.ServiceId, service_name = p.ServiceName, status = 1, status_text = "Pending Verification" }).ToList(),
            verified_certifications = verifiedCerts
        };
    }
}

public class GetServicesByHandymanHandler : IRequestHandler<GetServicesByHandymanQuery, object>
{
    private readonly HandymanDbContext _db;
    public GetServicesByHandymanHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(GetServicesByHandymanQuery request, CancellationToken cancellationToken)
    {
        var services = await _db.HandyManServices
            .Where(hms => hms.HandymanId == request.HandymanId)
            .GroupBy(hms => new { hms.ServiceId, ServiceName = hms.Service != null ? hms.Service.ServiceName : "" })
            .Select(g => new
            {
                ServiceId = g.Key.ServiceId,
                ServiceName = g.Key.ServiceName,
                Subservices = g.Select(sub => new
                {
                    SubserviceId = sub.SubServiceId,
                    SubserviceName = sub.SubService != null ? sub.SubService.SubServiceName : "",
                    Price = sub.Price
                }).ToList()
            })
            .OrderBy(s => s.ServiceId)
            .ToListAsync(cancellationToken);

        return services;
    }
}

public class GetAveragePriceHandler : IRequestHandler<GetAveragePriceQuery, object>
{
    private readonly HandymanDbContext _db;
    public GetAveragePriceHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(GetAveragePriceQuery request, CancellationToken cancellationToken)
    {
        var prices = await _db.HandyManServices
            .Where(hms => hms.SubServiceId == request.SubServiceId)
            .Select(hms => hms.Price)
            .ToListAsync(cancellationToken);

        if (!prices.Any())
            return new { success = false, message = "No handyman found for this service" };

        decimal avg = prices.Average(p => (decimal?)p) ?? 0;
        return new { success = true, average_price = Math.Round(avg, 2) };
    }
}

public class CalculatePriceHandler : IRequestHandler<CalculatePriceQuery, object>
{
    private readonly HandymanDbContext _db;
    public CalculatePriceHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(CalculatePriceQuery request, CancellationToken cancellationToken)
    {
        // Get handyman user info and certification
        var handymanData = await (from hm in _db.Handymen
                                  join u in _db.Users on hm.UserId equals u.UserId
                                  where hm.HandymanId == request.HandymanId
                                  select new { hm.UserId, Cnic = u.Cnic })
            .FirstOrDefaultAsync(cancellationToken);

        if (handymanData == null)
            return new { success = false, message = "Handyman not found" };

        // Get subservice and its parent service
        var subService = await (from ss in _db.SubServices
                                join s in _db.Services on ss.ServiceId equals s.ServiceId
                                where ss.SubServiceId == request.SubServiceId
                                select new { ss.BasePrice, ss.ServiceId, ServiceName = s.ServiceName })
            .FirstOrDefaultAsync(cancellationToken);

        if (subService == null)
            return new { success = false, message = "SubService not found" };

        decimal basePrice = subService.BasePrice;

        // Get certification for this handyman and service
        var cert = await _db.HandymanCertifications
            .Where(c => c.HandymanId == request.HandymanId && c.ServiceId == subService.ServiceId && c.Status == 2)
            .Include(c => c.Institute)
            .FirstOrDefaultAsync(cancellationToken);

        double totalBoost = 0.0;

        if (cert != null)
        {
            // 1. Experience tier boost
            int expYears = cert.ExperienceYear ?? 0;
            string tierName = expYears <= 2 ? "Junior"
                            : expYears <= 5 ? "Mid"
                            : expYears <= 10 ? "Senior"
                            : "Expert";
            var expTier = await _db.ExperienceTiers.FirstOrDefaultAsync(t => t.TierName == tierName, cancellationToken);
            if (expTier != null) totalBoost += expTier.BoostPercentage;

            // 2. Institute tier boost via institute ranking
            if (cert.Institute?.Ranking != null)
            {
                var instBoost = await _db.InstituteTierBoosts
                    .FirstOrDefaultAsync(b => b.InstituteTierId == cert.Institute.Ranking, cancellationToken);
                if (instBoost != null) totalBoost += instBoost.BoostPercentage;
            }
        }

        // 3. Grade and course level boost via RegisterStudent
        if (!string.IsNullOrEmpty(handymanData.Cnic))
        {
            var student = await _db.RegisterStudents
                .FirstOrDefaultAsync(r => r.Cnic == handymanData.Cnic, cancellationToken);

            if (student != null)
            {
                // Grade boost
                if (!string.IsNullOrEmpty(student.Grade))
                {
                    var gradeBoost = await _db.GradeBoosts
                        .FirstOrDefaultAsync(g => g.Grade == student.Grade, cancellationToken);
                    if (gradeBoost != null) totalBoost += gradeBoost.BoostPercentage;
                }

                // Course level boost
                if (student.CourseLevel.HasValue)
                {
                    var courseLvlBoost = await _db.CourseLevelBoosts
                        .FirstOrDefaultAsync(c => c.CourseLevelId == student.CourseLevel.Value, cancellationToken);
                    if (courseLvlBoost != null) totalBoost += courseLvlBoost.BoostPercentage;
                }
            }
        }

        decimal boostAmount = basePrice * (decimal)totalBoost / 100m;
        decimal finalPrice = basePrice + boostAmount;

        return new
        {
            success = true,
            base_price = Math.Round(basePrice, 2),
            boost_percentage = Math.Round(totalBoost, 2),
            boost_price = Math.Round(boostAmount, 2),
            final_price = Math.Round(finalPrice, 2)
        };
    }
}
