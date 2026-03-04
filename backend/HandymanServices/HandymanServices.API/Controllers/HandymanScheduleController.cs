using HandymanServices.Application.Features.HandymanSchedule.Commands;
using HandymanServices.Application.Features.HandymanSchedule.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HandymanServices.API.Controllers;

[ApiController]
[Authorize]
public class HandymanScheduleController : ControllerBase
{
    private readonly IMediator _mediator;
    public HandymanScheduleController(IMediator mediator) => _mediator = mediator;

    [HttpGet]
    [Route("HandymanScheduleApi/GetSchedule/{handymanId}")]
    public async Task<IActionResult> GetSchedule(string handymanId)
        => Ok(await _mediator.Send(new GetScheduleQuery(handymanId)));

    [HttpPost]
    [Route("HandymanScheduleApi/AddScheduleSlot")]
    public async Task<IActionResult> AddScheduleSlot([FromBody] AddScheduleSlotCommand command)
        => Ok(await _mediator.Send(command));

    [HttpPut]
    [Route("HandymanScheduleApi/UpdateSchedule")]
    public async Task<IActionResult> UpdateSchedule([FromBody] UpdateScheduleCommand command)
        => Ok(await _mediator.Send(command));

    [HttpDelete]
    [Route("HandymanScheduleApi/DeleteSchedule/{scheduleId}")]
    public async Task<IActionResult> DeleteSchedule(int scheduleId)
        => Ok(await _mediator.Send(new DeleteScheduleCommand(scheduleId)));
}
