using HandymanServices.Application.Features.Admin.Commands;
using HandymanServices.Application.Features.Admin.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HandymanServices.API.Controllers;

[ApiController]
[Authorize]
public class AdminController : ControllerBase
{
    private readonly IMediator _mediator;
    public AdminController(IMediator mediator) => _mediator = mediator;

    [HttpGet]
    [Route("AdminApi/GetBoostConfiguration")]
    public async Task<IActionResult> GetBoostConfiguration()
        => Ok(await _mediator.Send(new GetBoostConfigurationQuery()));

    [HttpPut]
    [Route("AdminApi/UpdateExperienceTier")]
    public async Task<IActionResult> UpdateExperienceTier([FromBody] UpdateExperienceTierCommand command)
        => Ok(await _mediator.Send(command));

    [HttpPut]
    [Route("AdminApi/UpdateGradeBoost")]
    public async Task<IActionResult> UpdateGradeBoost([FromBody] UpdateGradeBoostCommand command)
        => Ok(await _mediator.Send(command));

    [HttpPut]
    [Route("AdminApi/UpdateInstituteTierBoost")]
    public async Task<IActionResult> UpdateInstituteTierBoost([FromBody] UpdateInstituteTierBoostCommand command)
        => Ok(await _mediator.Send(command));

    [HttpPut]
    [Route("AdminApi/UpdateCourseLevelBoost")]
    public async Task<IActionResult> UpdateCourseLevelBoost([FromBody] UpdateCourseLevelBoostCommand command)
        => Ok(await _mediator.Send(command));
}
