using HandymanServices.Application.Features.Profile.Queries;
using HandymanServices.Infrastructure.Persistence;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Features.Profile.Queries;

public class GetProfileHandler : IRequestHandler<GetProfileQuery, object>
{
    private readonly HandymanDbContext _db;
    public GetProfileHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(GetProfileQuery request, CancellationToken cancellationToken)
    {
        var user = await _db.Users
            .Where(u => u.UserId == request.UserId)
            .Select(u => new
            {
                u.UserId,
                u.Fname,
                u.Lname,
                u.Email,
                u.ContactNo,
                u.Role,
                u.Userimage,
                u.Locationlat,
                u.Locationlong,
                u.Cnic
            })
            .FirstOrDefaultAsync(cancellationToken);

        if (user == null)
            return new { success = false, message = "User not found" };

        return new { success = true, profile = user };
    }
}
