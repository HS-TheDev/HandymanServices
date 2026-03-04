using HandymanServices.Application.Features.Customer.Queries.GetAvailableHandymen;
using HandymanServices.Application.Features.Customer.Queries.GetHandymenForContract;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HandymanServices.API.Controllers;

[ApiController]
[Authorize]
public class CustomerController : ControllerBase
{
    private readonly IMediator _mediator;
    public CustomerController(IMediator mediator) => _mediator = mediator;

    [HttpPost]
    [Route("CustomerApi/GetAvailableHandymenWithScheduling")]
    public async Task<IActionResult> GetAvailableHandymenWithScheduling([FromBody] GetAvailableHandymenQuery query)
        => Ok(await _mediator.Send(query));

    [HttpPost]
    [Route("CustomerApi/GetAvailableHandymenForContract")]
    public async Task<IActionResult> GetAvailableHandymenForContract([FromBody] GetHandymenForContractQuery query)
        => Ok(await _mediator.Send(query));
}
