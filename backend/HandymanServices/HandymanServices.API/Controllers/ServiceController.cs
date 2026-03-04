using HandymanServices.Application.Features.Services.Commands;
using HandymanServices.Application.Features.Services.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HandymanServices.API.Controllers;

[ApiController]
[Authorize]
public class ServiceController : ControllerBase
{
    private readonly IMediator _mediator;
    public ServiceController(IMediator mediator) => _mediator = mediator;

    [HttpGet]
    [Route("ServiceApi/GetServices")]
    public async Task<IActionResult> GetServices()
        => Ok(await _mediator.Send(new GetServicesQuery()));

    [HttpGet]
    [Route("ServiceApi/GetService/{serviceId}")]
    public async Task<IActionResult> GetServiceById(int serviceId)
        => Ok(await _mediator.Send(new GetServiceByIdQuery(serviceId)));

    [HttpPost]
    [Route("ServiceApi/CreateService")]
    public async Task<IActionResult> CreateService([FromBody] CreateServiceCommand command)
        => Ok(await _mediator.Send(command));

    [HttpPut]
    [Route("ServiceApi/UpdateService")]
    public async Task<IActionResult> UpdateService([FromBody] UpdateServiceCommand command)
        => Ok(await _mediator.Send(command));

    [HttpDelete]
    [Route("ServiceApi/DeleteService/{serviceId}")]
    public async Task<IActionResult> DeleteService(int serviceId)
        => Ok(await _mediator.Send(new DeleteServiceCommand(serviceId)));
}
