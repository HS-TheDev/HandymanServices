using HandymanServices.Application.Features.Profile.Commands;
using HandymanServices.Infrastructure.Persistence;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Features.Profile.Commands;

public class UpdateProfileHandler : IRequestHandler<UpdateProfileCommand, object>
{
    private readonly HandymanDbContext _db;
    public UpdateProfileHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(UpdateProfileCommand request, CancellationToken cancellationToken)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.UserId == request.UserId, cancellationToken);
        if (user == null)
            return new { success = false, message = "User not found" };

        if (request.Fname != null) user.Fname = request.Fname;
        if (request.Lname != null) user.Lname = request.Lname;
        if (request.ContactNo != null) user.ContactNo = request.ContactNo;
        if (request.Locationlat.HasValue) user.Locationlat = request.Locationlat;
        if (request.Locationlong.HasValue) user.Locationlong = request.Locationlong;

        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Profile updated successfully" };
    }
}

public class UploadProfileImageHandler : IRequestHandler<UploadProfileImageCommand, object>
{
    private readonly HandymanDbContext _db;
    public UploadProfileImageHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(UploadProfileImageCommand request, CancellationToken cancellationToken)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.UserId == request.UserId, cancellationToken);
        if (user == null)
            return new { success = false, message = "User not found" };

        user.Userimage = request.ImagePath;
        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Profile image uploaded", image_path = user.Userimage };
    }
}
