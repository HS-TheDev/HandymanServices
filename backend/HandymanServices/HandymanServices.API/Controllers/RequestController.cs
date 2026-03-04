using HandymanServices.Application.Features.Request.Commands;
using HandymanServices.Application.Features.Request.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HandymanServices.API.Controllers;

[ApiController]
[Authorize]
public class RequestController : ControllerBase
{
    private readonly IMediator _mediator;
    public RequestController(IMediator mediator) => _mediator = mediator;

    [HttpPost]
    [Route("RequestApi/SendServiceRequest")]
    public async Task<IActionResult> SendServiceRequest([FromBody] SendServiceRequestCommand command)
        => Ok(await _mediator.Send(command));

    [HttpGet]
    [Route("RequestApi/ValidRequests")]
    public async Task<IActionResult> GetValidRequests([FromQuery] string handymanId)
        => Ok(await _mediator.Send(new GetValidRequestsQuery(handymanId)));

    [HttpPost]
    [Route("RequestApi/AcceptRequest/{reqId}")]
    public async Task<IActionResult> AcceptRequest(int reqId, [FromQuery] string handymanId)
        => Ok(await _mediator.Send(new AcceptRequestCommand(reqId, handymanId)));

    [HttpDelete]
    [Route("RequestApi/DeleteRequest/{reqId}")]
    public async Task<IActionResult> DeleteRequest(int reqId)
        => Ok(await _mediator.Send(new DeleteRequestCommand(reqId)));

    [HttpPut]
    [Route("RequestApi/UpdateRequestStatus")]
    public async Task<IActionResult> UpdateRequestStatus([FromQuery] int reqId, [FromQuery] string reschby)
        => Ok(await _mediator.Send(new UpdateRequestStatusCommand(reqId, "Reschedule", reschby)));

    [HttpPost]
    [Route("RequestApi/UpdateRequestSlots")]
    public async Task<IActionResult> UpdateRequestSlots([FromQuery] int reqId, [FromBody] List<RequestSlotData> slots)
        => Ok(await _mediator.Send(new UpdateRequestSlotsCommand { ReqId = reqId, Slots = slots }));
}
