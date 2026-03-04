using HandymanServices.Application.Features.User.Commands;
using HandymanServices.Infrastructure.Persistence;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Entities = HandymanServices.Infrastructure.Persistence.Entities;

namespace HandymanServices.Infrastructure.Features.User.Commands;

public class LoginCommandHandler : IRequestHandler<LoginCommand, object>
{
    private readonly HandymanDbContext _db;
    private readonly IConfiguration _config;

    public LoginCommandHandler(HandymanDbContext db, IConfiguration config)
    {
        _db = db;
        _config = config;
    }

    public async Task<object> Handle(LoginCommand request, CancellationToken cancellationToken)
    {
        var user = await _db.Users
            .FirstOrDefaultAsync(u => u.Email == request.Email && u.Password == request.Password, cancellationToken);

        if (user == null)
            return new { success = false, message = "Invalid email or password" };

        string roleSpecificId = "";
        object? roleData = null;

        switch (user.Role)
        {
            case "Handyman":
                var handyman = await _db.Handymen.FirstOrDefaultAsync(h => h.UserId == user.UserId, cancellationToken);
                roleSpecificId = handyman?.HandymanId ?? "";
                roleData = new { handyman_id = roleSpecificId };
                break;
            case "Customer":
                var customer = await _db.Customers.FirstOrDefaultAsync(c => c.UserId == user.UserId, cancellationToken);
                roleSpecificId = customer?.CustomerId ?? "";
                roleData = new { customer_id = roleSpecificId };
                break;
            case "Admin":
                var admin = await _db.Admins.FirstOrDefaultAsync(a => a.UserId == user.UserId, cancellationToken);
                roleSpecificId = admin?.AdminId ?? "";
                roleData = new { admin_id = roleSpecificId };
                break;
            case "Institute":
                var institute = await _db.Institutes.FirstOrDefaultAsync(i => i.UserId == user.UserId, cancellationToken);
                roleSpecificId = institute?.InstituteId.ToString() ?? "";
                roleData = new { institute_id = roleSpecificId };
                break;
        }

        var token = GenerateJwtToken(user, roleSpecificId);

        return new
        {
            success = true,
            message = "Login successful",
            token,
            user_id = user.UserId,
            role = user.Role,
            role_data = roleData
        };
    }

    private string GenerateJwtToken(Entities.User user, string roleSpecificId)
    {
        var secret = _config["Jwt:Secret"]!;
        var issuer = _config["Jwt:Issuer"]!;
        var audience = _config["Jwt:Audience"]!;
        var expiryHours = int.Parse(_config["Jwt:ExpiryHours"] ?? "24");

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.UserId.ToString()),
            new Claim(ClaimTypes.Email, user.Email ?? ""),
            new Claim(ClaimTypes.Role, user.Role ?? ""),
            new Claim("role_specific_id", roleSpecificId)
        };

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: DateTime.UtcNow.AddHours(expiryHours),
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}

public class RegisterCommandHandler : IRequestHandler<RegisterCommand, object>
{
    private readonly HandymanDbContext _db;

    public RegisterCommandHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        var existingUser = await _db.Users.AnyAsync(u => u.Email == request.Email, cancellationToken);
        if (existingUser)
            return new { success = false, message = "Email already registered" };

        var user = new Entities.User
        {
            Fname = request.Fname,
            Lname = request.Lname,
            Email = request.Email,
            Password = request.Password,
            ContactNo = request.ContactNo,
            Cnic = request.Cnic,
            Locationlat = request.Locationlat,
            Locationlong = request.Locationlong,
            Role = request.Role
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync(cancellationToken);

        string roleSpecificId = "";

        switch (request.Role)
        {
            case "Handyman":
                var handymanId = $"H{user.UserId:D4}";
                _db.Handymen.Add(new Entities.Handyman { HandymanId = handymanId, UserId = user.UserId, Status = 1 });
                roleSpecificId = handymanId;
                break;
            case "Customer":
                var customerId = $"C{user.UserId:D4}";
                _db.Customers.Add(new Entities.Customer { CustomerId = customerId, UserId = user.UserId, Status = 1 });
                roleSpecificId = customerId;
                break;
            case "Admin":
                var adminId = $"A{user.UserId:D4}";
                _db.Admins.Add(new Entities.Admin { AdminId = adminId, UserId = user.UserId });
                roleSpecificId = adminId;
                break;
        }

        await _db.SaveChangesAsync(cancellationToken);

        return new
        {
            success = true,
            message = "User registered successfully",
            user_id = user.UserId,
            role = user.Role,
            role_specific_id = roleSpecificId
        };
    }
}
