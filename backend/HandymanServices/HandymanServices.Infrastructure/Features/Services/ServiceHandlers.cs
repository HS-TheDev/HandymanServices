using HandymanServices.Application.Features.Services.Commands;
using HandymanServices.Application.Features.Services.Queries;
using HandymanServices.Infrastructure.Persistence;
using HandymanServices.Infrastructure.Persistence.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Features.Services;

public class GetServicesHandler : IRequestHandler<GetServicesQuery, object>
{
    private readonly HandymanDbContext _db;
    public GetServicesHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(GetServicesQuery request, CancellationToken cancellationToken)
    {
        var services = await _db.Services
            .Select(s => new
            {
                s.ServiceId,
                s.ServiceName,
                s.ServiceIcon,
                SubServiceCount = s.SubServices.Count
            })
            .ToListAsync(cancellationToken);
        return new { success = true, count = services.Count, services };
    }
}

public class GetServiceByIdHandler : IRequestHandler<GetServiceByIdQuery, object>
{
    private readonly HandymanDbContext _db;
    public GetServiceByIdHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(GetServiceByIdQuery request, CancellationToken cancellationToken)
    {
        var service = await _db.Services
            .Where(s => s.ServiceId == request.ServiceId)
            .Select(s => new
            {
                s.ServiceId,
                s.ServiceName,
                s.ServiceIcon,
                SubServices = s.SubServices.Select(ss => new
                {
                    ss.SubServiceId,
                    ss.SubServiceName,
                    ss.BasePrice
                }).ToList()
            })
            .FirstOrDefaultAsync(cancellationToken);

        if (service == null)
            return new { success = false, message = "Service not found" };
        return new { success = true, service };
    }
}

public class CreateServiceHandler : IRequestHandler<CreateServiceCommand, object>
{
    private readonly HandymanDbContext _db;
    public CreateServiceHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(CreateServiceCommand request, CancellationToken cancellationToken)
    {
        var service = new Service
        {
            ServiceName = request.ServiceName,
            ServiceIcon = request.ServiceIcon
        };
        _db.Services.Add(service);
        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Service created", service_id = service.ServiceId };
    }
}

public class UpdateServiceHandler : IRequestHandler<UpdateServiceCommand, object>
{
    private readonly HandymanDbContext _db;
    public UpdateServiceHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(UpdateServiceCommand request, CancellationToken cancellationToken)
    {
        var service = await _db.Services.FindAsync(new object[] { request.ServiceId }, cancellationToken);
        if (service == null)
            return new { success = false, message = "Service not found" };

        if (request.ServiceName != null) service.ServiceName = request.ServiceName;
        if (request.ServiceIcon != null) service.ServiceIcon = request.ServiceIcon;

        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Service updated" };
    }
}

public class DeleteServiceHandler : IRequestHandler<DeleteServiceCommand, object>
{
    private readonly HandymanDbContext _db;
    public DeleteServiceHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(DeleteServiceCommand request, CancellationToken cancellationToken)
    {
        var service = await _db.Services.FindAsync(new object[] { request.ServiceId }, cancellationToken);
        if (service == null)
            return new { success = false, message = "Service not found" };

        _db.Services.Remove(service);
        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Service deleted" };
    }
}
