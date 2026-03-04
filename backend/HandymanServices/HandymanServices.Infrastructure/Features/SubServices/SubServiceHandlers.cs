using HandymanServices.Application.Features.SubServices.Commands;
using HandymanServices.Application.Features.SubServices.Queries;
using HandymanServices.Infrastructure.Persistence;
using HandymanServices.Infrastructure.Persistence.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Features.SubServices;

public class GetSubServicesHandler : IRequestHandler<GetSubServicesQuery, object>
{
    private readonly HandymanDbContext _db;
    public GetSubServicesHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(GetSubServicesQuery request, CancellationToken cancellationToken)
    {
        var query = _db.SubServices.AsQueryable();
        if (request.ServiceId.HasValue)
            query = query.Where(ss => ss.ServiceId == request.ServiceId);

        var subServices = await query
            .Select(ss => new
            {
                ss.SubServiceId,
                ss.SubServiceName,
                ss.BasePrice,
                ss.ServiceId,
                ServiceName = ss.Service != null ? ss.Service.ServiceName : null
            })
            .ToListAsync(cancellationToken);

        return new { success = true, count = subServices.Count, sub_services = subServices };
    }
}

public class GetSubServiceByIdHandler : IRequestHandler<GetSubServiceByIdQuery, object>
{
    private readonly HandymanDbContext _db;
    public GetSubServiceByIdHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(GetSubServiceByIdQuery request, CancellationToken cancellationToken)
    {
        var subService = await _db.SubServices
            .Where(ss => ss.SubServiceId == request.SubServiceId)
            .Select(ss => new
            {
                ss.SubServiceId,
                ss.SubServiceName,
                ss.BasePrice,
                ss.ServiceId,
                ServiceName = ss.Service != null ? ss.Service.ServiceName : null
            })
            .FirstOrDefaultAsync(cancellationToken);

        if (subService == null)
            return new { success = false, message = "SubService not found" };
        return new { success = true, sub_service = subService };
    }
}

public class CreateSubServiceHandler : IRequestHandler<CreateSubServiceCommand, object>
{
    private readonly HandymanDbContext _db;
    public CreateSubServiceHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(CreateSubServiceCommand request, CancellationToken cancellationToken)
    {
        var serviceExists = await _db.Services.AnyAsync(s => s.ServiceId == request.ServiceId, cancellationToken);
        if (!serviceExists)
            return new { success = false, message = "Parent service not found" };

        var subService = new SubService
        {
            ServiceId = request.ServiceId,
            SubServiceName = request.SubServiceName,
            BasePrice = request.BasePrice
        };
        _db.SubServices.Add(subService);
        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "SubService created", sub_service_id = subService.SubServiceId };
    }
}

public class UpdateSubServiceHandler : IRequestHandler<UpdateSubServiceCommand, object>
{
    private readonly HandymanDbContext _db;
    public UpdateSubServiceHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(UpdateSubServiceCommand request, CancellationToken cancellationToken)
    {
        var subService = await _db.SubServices.FindAsync(new object[] { request.SubServiceId }, cancellationToken);
        if (subService == null)
            return new { success = false, message = "SubService not found" };

        if (request.SubServiceName != null) subService.SubServiceName = request.SubServiceName;
        if (request.BasePrice.HasValue) subService.BasePrice = request.BasePrice.Value;

        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "SubService updated" };
    }
}

public class DeleteSubServiceHandler : IRequestHandler<DeleteSubServiceCommand, object>
{
    private readonly HandymanDbContext _db;
    public DeleteSubServiceHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(DeleteSubServiceCommand request, CancellationToken cancellationToken)
    {
        var subService = await _db.SubServices.FindAsync(new object[] { request.SubServiceId }, cancellationToken);
        if (subService == null)
            return new { success = false, message = "SubService not found" };

        _db.SubServices.Remove(subService);
        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "SubService deleted" };
    }
}
