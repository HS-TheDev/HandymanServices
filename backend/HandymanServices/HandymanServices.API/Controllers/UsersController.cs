using HandymanServices.Application.Features.User.Commands;
using HandymanServices.Application.Features.User.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HandymanServices.API.Controllers;

[ApiController]
public class UsersController : ControllerBase
{
    private readonly IMediator _mediator;
    public UsersController(IMediator mediator) => _mediator = mediator;

    [HttpPost]
    [Route("UsersApi/Login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login([FromBody] LoginCommand command)
        => Ok(await _mediator.Send(command));

    [HttpPost]
    [Route("UsersApi/Register")]
    [AllowAnonymous]
    public async Task<IActionResult> Register([FromBody] RegisterCommand command)
        => Ok(await _mediator.Send(command));

    [HttpGet]
    [Route("UsersApi/GetUsers")]
    [Authorize]
    public async Task<IActionResult> GetUsers()
        => Ok(await _mediator.Send(new GetUsersQuery()));
}
