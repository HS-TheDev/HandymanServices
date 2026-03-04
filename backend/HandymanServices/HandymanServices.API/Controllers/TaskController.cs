using HandymanServices.Application.Features.Tasks.Commands;
using HandymanServices.Application.Features.Tasks.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HandymanServices.API.Controllers;

[ApiController]
[Authorize]
public class TaskController : ControllerBase
{
    private readonly IMediator _mediator;
    public TaskController(IMediator mediator) => _mediator = mediator;

    [HttpGet]
    [Route("TaskApi/GetAssignments")]
    public async Task<IActionResult> GetAssignments([FromQuery] string? handymanId = null)
        => Ok(await _mediator.Send(new GetAssignmentsQuery(handymanId)));

    [HttpPost]
    [Route("TaskApi/CreateAssignment")]
    public async Task<IActionResult> CreateAssignment([FromBody] CreateAssignmentCommand command)
        => Ok(await _mediator.Send(command));

    [HttpPut]
    [Route("TaskApi/UpdateAssignment")]
    public async Task<IActionResult> UpdateAssignment([FromBody] UpdateAssignmentCommand command)
        => Ok(await _mediator.Send(command));

    [HttpDelete]
    [Route("TaskApi/DeleteAssignment/{assignmentId}")]
    public async Task<IActionResult> DeleteAssignment(int assignmentId)
        => Ok(await _mediator.Send(new DeleteAssignmentCommand(assignmentId)));
}
