using HandymanServices.Application.Features.Master.Commands;
using HandymanServices.Application.Features.Master.Queries;
using HandymanServices.Infrastructure.Persistence;
using HandymanServices.Infrastructure.Persistence.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Features.Master;

public class GetMastersHandler : IRequestHandler<GetMastersQuery, object>
{
    private readonly HandymanDbContext _db;
    public GetMastersHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(GetMastersQuery request, CancellationToken cancellationToken)
    {
        var masters = await _db.Masters
            .Select(m => new
            {
                m.MasterId,
                m.HandymanId,
                m.MasterRating,
                HandymanName = m.Handyman != null && m.Handyman.User != null
                    ? m.Handyman.User.Fname + " " + m.Handyman.User.Lname
                    : null
            })
            .ToListAsync(cancellationToken);

        return new { success = true, count = masters.Count, masters };
    }
}

public class GetEligibleHandymenForMasterHandler : IRequestHandler<GetEligibleHandymenForMasterQuery, object>
{
    private readonly HandymanDbContext _db;
    public GetEligibleHandymenForMasterHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(GetEligibleHandymenForMasterQuery request, CancellationToken cancellationToken)
    {
        // Eligible: rating >= 4.5 AND at least 3 completed requests AND not already a master
        var masterHandymanIds = await _db.Masters
            .Select(m => m.HandymanId)
            .ToListAsync(cancellationToken);

        var eligible = await _db.Handymen
            .Where(h => h.Rating >= 4.5m
                && !masterHandymanIds.Contains(h.HandymanId)
                && h.Requests.Count(r => r.Status == "Completed") >= 3)
            .Select(h => new
            {
                h.HandymanId,
                h.Rating,
                CompletedRequests = h.Requests.Count(r => r.Status == "Completed"),
                Name = h.User != null ? h.User.Fname + " " + h.User.Lname : null
            })
            .ToListAsync(cancellationToken);

        return new { success = true, count = eligible.Count, eligible_handymen = eligible };
    }
}

public class PromoteToMasterHandler : IRequestHandler<PromoteToMasterCommand, object>
{
    private readonly HandymanDbContext _db;
    public PromoteToMasterHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(PromoteToMasterCommand request, CancellationToken cancellationToken)
    {
        var handyman = await _db.Handymen
            .Include(h => h.Requests)
            .FirstOrDefaultAsync(h => h.HandymanId == request.HandymanId, cancellationToken);

        if (handyman == null)
            return new { success = false, message = "Handyman not found" };

        if (handyman.Rating < 4.5m)
            return new { success = false, message = "Handyman rating must be at least 4.5" };

        var completedCount = handyman.Requests.Count(r => r.Status == "Completed");
        if (completedCount < 3)
            return new { success = false, message = "Handyman must have at least 3 completed requests" };

        var alreadyMaster = await _db.Masters.AnyAsync(m => m.HandymanId == request.HandymanId, cancellationToken);
        if (alreadyMaster)
            return new { success = false, message = "Handyman is already a master" };

        var master = new Persistence.Entities.Master
        {
            HandymanId = request.HandymanId,
            MasterRating = (double?)handyman.Rating
        };
        _db.Masters.Add(master);
        await _db.SaveChangesAsync(cancellationToken);

        return new { success = true, message = "Handyman promoted to master", master_id = master.MasterId };
    }
}
