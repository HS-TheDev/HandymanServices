using HandymanServices.Application.Features.Handyman.Commands;
using HandymanServices.Infrastructure.Persistence;
using HandymanServices.Infrastructure.Persistence.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Features.Handyman.Commands;

public class UploadCertificateHandler : IRequestHandler<UploadCertificateCommand, object>
{
    private readonly HandymanDbContext _db;
    public UploadCertificateHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(UploadCertificateCommand request, CancellationToken cancellationToken)
    {
        var exists = await _db.Handymen.AnyAsync(h => h.HandymanId == request.HandymanId, cancellationToken);
        if (!exists) return new { success = false, message = "Handyman not found" };

        var cert = new HandymanCertification
        {
            HandymanId = request.HandymanId,
            ServiceId = request.ServiceId,
            InstituteId = request.InstituteId,
            ExperienceYear = request.ExperienceYear,
            CertificationPath = request.CertificationPath,
            Status = 1
        };

        _db.HandymanCertifications.Add(cert);
        await _db.SaveChangesAsync(cancellationToken);

        return new
        {
            message = "Certificate uploaded successfully",
            certification_id = cert.CertificationId,
            h_id = cert.HandymanId,
            s_id = cert.ServiceId,
            path = cert.CertificationPath,
            status = cert.Status
        };
    }
}

public class UpdatePriceHandler : IRequestHandler<UpdatePriceCommand, object>
{
    private readonly HandymanDbContext _db;
    public UpdatePriceHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(UpdatePriceCommand request, CancellationToken cancellationToken)
    {
        var handyman = await _db.Handymen.FirstOrDefaultAsync(h => h.UserId == request.UserId, cancellationToken);
        if (handyman == null) return new { success = false, message = "Handyman not found" };

        var record = await _db.HandyManServices
            .FirstOrDefaultAsync(hs => hs.HandymanId == handyman.HandymanId && hs.SubServiceId == request.SubId, cancellationToken);
        if (record == null) return new { success = false, message = "Service record not found" };

        record.Price = request.NewPrice;
        await _db.SaveChangesAsync(cancellationToken);
        return new { message = "Price updated successfully" };
    }
}

public class DeleteHandymanServiceByUserHandler : IRequestHandler<DeleteHandymanServiceByUserCommand, object>
{
    private readonly HandymanDbContext _db;
    public DeleteHandymanServiceByUserHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(DeleteHandymanServiceByUserCommand request, CancellationToken cancellationToken)
    {
        var handymanId = await _db.Handymen
            .Where(h => h.UserId == request.UserId)
            .Select(h => h.HandymanId)
            .FirstOrDefaultAsync(cancellationToken);

        if (handymanId == null) return new { success = false, message = "Handyman not found" };

        var records = await _db.HandyManServices
            .Where(hms => hms.HandymanId == handymanId && hms.ServiceId == request.ServiceId)
            .ToListAsync(cancellationToken);

        if (!records.Any()) return new { success = false, message = "No records found" };

        _db.HandyManServices.RemoveRange(records);
        await _db.SaveChangesAsync(cancellationToken);
        return new { message = "Service and its subservices deleted successfully" };
    }
}

public class DeleteHandymanSubserviceByUserHandler : IRequestHandler<DeleteHandymanSubserviceByUserCommand, object>
{
    private readonly HandymanDbContext _db;
    public DeleteHandymanSubserviceByUserHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(DeleteHandymanSubserviceByUserCommand request, CancellationToken cancellationToken)
    {
        var handymanId = await _db.Handymen
            .Where(h => h.UserId == request.UserId)
            .Select(h => h.HandymanId)
            .FirstOrDefaultAsync(cancellationToken);

        if (handymanId == null) return new { success = false, message = "Handyman not found" };

        var record = await _db.HandyManServices
            .FirstOrDefaultAsync(hms => hms.HandymanId == handymanId && hms.SubServiceId == request.SubId, cancellationToken);

        if (record == null) return new { success = false, message = "Subservice record not found" };

        _db.HandyManServices.Remove(record);
        await _db.SaveChangesAsync(cancellationToken);
        return new { message = "Subservice deleted successfully" };
    }
}

public class AddHandymanServicesHandler : IRequestHandler<AddHandymanServicesCommand, object>
{
    private readonly HandymanDbContext _db;
    public AddHandymanServicesHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(AddHandymanServicesCommand request, CancellationToken cancellationToken)
    {
        if (request.Services == null || !request.Services.Any())
            return new { success = false, message = "No services provided" };

        foreach (var s in request.Services)
        {
            var handymanExists = await _db.Handymen.AnyAsync(h => h.HandymanId == s.HandymanId, cancellationToken);
            if (!handymanExists)
                return new { success = false, message = $"Invalid handyman id: {s.HandymanId}" };

            var serviceExists = await _db.Services.AnyAsync(x => x.ServiceId == s.ServiceId, cancellationToken);
            if (!serviceExists)
                return new { success = false, message = $"Invalid service id: {s.ServiceId}" };

            var subExists = await _db.SubServices.AnyAsync(x => x.SubServiceId == s.SubServiceId && x.ServiceId == s.ServiceId, cancellationToken);
            if (!subExists)
                return new { success = false, message = $"Invalid subservice id: {s.SubServiceId}" };

            var certExists = await _db.HandymanCertifications
                .AnyAsync(hc => hc.HandymanId == s.HandymanId && hc.ServiceId == s.ServiceId && hc.Status == 2, cancellationToken);
            if (!certExists)
            {
                var svc = await _db.Services.Where(x => x.ServiceId == s.ServiceId).Select(x => x.ServiceName).FirstOrDefaultAsync(cancellationToken);
                return new { message = $"Handyman is not certified for {svc ?? "this service"}. Please add certification first." };
            }

            bool alreadyExists = await _db.HandyManServices.AnyAsync(x =>
                x.HandymanId == s.HandymanId && x.SubServiceId == s.SubServiceId && x.ServiceId == s.ServiceId, cancellationToken);
            if (alreadyExists) continue;

            _db.HandyManServices.Add(new HandyManService
            {
                HandymanId = s.HandymanId,
                SubServiceId = s.SubServiceId,
                ServiceId = s.ServiceId,
                Price = s.Price
            });
        }

        await _db.SaveChangesAsync(cancellationToken);
        return new { message = "Services added successfully" };
    }
}

public class UpdateHandymanLocationHandler : IRequestHandler<UpdateHandymanLocationCommand, object>
{
    private readonly HandymanDbContext _db;
    public UpdateHandymanLocationHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(UpdateHandymanLocationCommand request, CancellationToken cancellationToken)
    {
        var handyman = await _db.Handymen.FirstOrDefaultAsync(h => h.HandymanId == request.HandymanId, cancellationToken);
        if (handyman == null) return new { success = false, message = "Handyman not found" };

        var user = await _db.Users.FirstOrDefaultAsync(u => u.UserId == handyman.UserId, cancellationToken);
        if (user == null) return new { success = false, message = "Associated user not found" };

        user.Locationlat = request.Latitude;
        user.Locationlong = request.Longitude;
        await _db.SaveChangesAsync(cancellationToken);

        return new
        {
            success = true,
            message = "Location updated successfully",
            handymanId = handyman.HandymanId,
            userId = user.UserId,
            latitude = user.Locationlat,
            longitude = user.Locationlong,
            timestamp = DateTime.Now
        };
    }
}

public class UpdateHandymanRadiusHandler : IRequestHandler<UpdateHandymanRadiusCommand, object>
{
    private readonly HandymanDbContext _db;
    public UpdateHandymanRadiusHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(UpdateHandymanRadiusCommand request, CancellationToken cancellationToken)
    {
        var handyman = await _db.Handymen.FirstOrDefaultAsync(h => h.HandymanId == request.HandymanId, cancellationToken);
        if (handyman == null) return new { success = false, message = "Handyman not found" };

        handyman.Radius = request.Radius;
        await _db.SaveChangesAsync(cancellationToken);
        return new { message = "Radius updated successfully", handymanId = handyman.HandymanId, radius = handyman.Radius };
    }
}
