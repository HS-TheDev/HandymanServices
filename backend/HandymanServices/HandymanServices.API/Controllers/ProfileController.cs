using HandymanServices.Application.Features.Profile.Commands;
using HandymanServices.Application.Features.Profile.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HandymanServices.API.Controllers;

[ApiController]
[Authorize]
public class ProfileController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly IWebHostEnvironment _env;

    public ProfileController(IMediator mediator, IWebHostEnvironment env)
    {
        _mediator = mediator;
        _env = env;
    }

    [HttpGet]
    [Route("ProfileApi/GetProfile/{userId}")]
    public async Task<IActionResult> GetProfile(int userId)
        => Ok(await _mediator.Send(new GetProfileQuery(userId)));

    [HttpPut]
    [Route("ProfileApi/UpdateProfile")]
    public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileCommand command)
        => Ok(await _mediator.Send(command));

    [HttpPost]
    [Route("ProfileApi/UploadProfileImage")]
    public async Task<IActionResult> UploadProfileImage([FromQuery] int userId, IFormFile image)
    {
        var uploadsFolder = Path.Combine(_env.WebRootPath ?? "wwwroot", "images", "profiles");
        Directory.CreateDirectory(uploadsFolder);
        var ext = Path.GetExtension(image.FileName);
        var fileName = $"user_{userId}_{DateTime.UtcNow.Ticks}{ext}";
        var filePath = Path.Combine(uploadsFolder, fileName);
        await using var stream = new FileStream(filePath, FileMode.Create);
        await image.CopyToAsync(stream);
        var imagePath = $"images/profiles/{fileName}";
        return Ok(await _mediator.Send(new UploadProfileImageCommand { UserId = userId, ImagePath = imagePath }));
    }
}
