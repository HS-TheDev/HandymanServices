using HandymanServices.Application.Features.User.Queries;
using HandymanServices.Infrastructure.Persistence;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Features.User.Queries;

public class GetUsersHandler : IRequestHandler<GetUsersQuery, object>
{
    private readonly HandymanDbContext _db;
    public GetUsersHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(GetUsersQuery request, CancellationToken cancellationToken)
    {
        var users = await _db.Users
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
                u.Locationlong
            })
            .ToListAsync(cancellationToken);

        return new { success = true, count = users.Count, users };
    }
}
