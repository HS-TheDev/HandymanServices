using HandymanServices.Application.Features.Master.Commands;
using HandymanServices.Application.Features.Master.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HandymanServices.API.Controllers;

[ApiController]
[Authorize]
public class MasterController : ControllerBase
{
    private readonly IMediator _mediator;
    public MasterController(IMediator mediator) => _mediator = mediator;

    [HttpGet]
    [Route("MasterApi/GetMasters")]
    public async Task<IActionResult> GetMasters()
        => Ok(await _mediator.Send(new GetMastersQuery()));

    [HttpGet]
    [Route("MasterApi/GetEligibleHandymen")]
    public async Task<IActionResult> GetEligibleHandymen()
        => Ok(await _mediator.Send(new GetEligibleHandymenForMasterQuery()));

    [HttpPost]
    [Route("MasterApi/PromoteToMaster/{handymanId}")]
    public async Task<IActionResult> PromoteToMaster(string handymanId)
        => Ok(await _mediator.Send(new PromoteToMasterCommand(handymanId)));
}
