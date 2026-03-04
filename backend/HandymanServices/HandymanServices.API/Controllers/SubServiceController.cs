using HandymanServices.Application.Features.SubServices.Commands;
using HandymanServices.Application.Features.SubServices.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HandymanServices.API.Controllers;

[ApiController]
[Authorize]
public class SubServiceController : ControllerBase
{
    private readonly IMediator _mediator;
    public SubServiceController(IMediator mediator) => _mediator = mediator;

    [HttpGet]
    [Route("SubServiceApi/GetSubServices")]
    public async Task<IActionResult> GetSubServices([FromQuery] int? serviceId = null)
        => Ok(await _mediator.Send(new GetSubServicesQuery(serviceId)));

    [HttpGet]
    [Route("SubServiceApi/GetSubService/{subServiceId}")]
    public async Task<IActionResult> GetSubServiceById(int subServiceId)
        => Ok(await _mediator.Send(new GetSubServiceByIdQuery(subServiceId)));

    [HttpPost]
    [Route("SubServiceApi/CreateSubService")]
    public async Task<IActionResult> CreateSubService([FromBody] CreateSubServiceCommand command)
        => Ok(await _mediator.Send(command));

    [HttpPut]
    [Route("SubServiceApi/UpdateSubService")]
    public async Task<IActionResult> UpdateSubService([FromBody] UpdateSubServiceCommand command)
        => Ok(await _mediator.Send(command));

    [HttpDelete]
    [Route("SubServiceApi/DeleteSubService/{subServiceId}")]
    public async Task<IActionResult> DeleteSubService(int subServiceId)
        => Ok(await _mediator.Send(new DeleteSubServiceCommand(subServiceId)));
}
