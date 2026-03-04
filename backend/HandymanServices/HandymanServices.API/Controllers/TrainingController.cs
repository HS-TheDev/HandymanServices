using HandymanServices.Application.Features.Training.Commands;
using HandymanServices.Application.Features.Training.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HandymanServices.API.Controllers;

[ApiController]
[Authorize]
public class TrainingController : ControllerBase
{
    private readonly IMediator _mediator;
    public TrainingController(IMediator mediator) => _mediator = mediator;

    [HttpGet]
    [Route("TrainingApi/GetSessions")]
    public async Task<IActionResult> GetSessions([FromQuery] int? masterId = null)
        => Ok(await _mediator.Send(new GetTrainingSessionsQuery(masterId)));

    [HttpGet]
    [Route("TrainingApi/GetSession/{sessionId}")]
    public async Task<IActionResult> GetSessionById(int sessionId)
        => Ok(await _mediator.Send(new GetTrainingSessionByIdQuery(sessionId)));

    [HttpGet]
    [Route("TrainingApi/GetEnrollments/{sessionId}")]
    public async Task<IActionResult> GetEnrollments(int sessionId)
        => Ok(await _mediator.Send(new GetEnrollmentsQuery(sessionId)));

    [HttpPost]
    [Route("TrainingApi/CreateSession")]
    public async Task<IActionResult> CreateSession([FromBody] CreateTrainingSessionCommand command)
        => Ok(await _mediator.Send(command));

    [HttpPut]
    [Route("TrainingApi/UpdateSession")]
    public async Task<IActionResult> UpdateSession([FromBody] UpdateTrainingSessionCommand command)
        => Ok(await _mediator.Send(command));

    [HttpDelete]
    [Route("TrainingApi/DeleteSession/{sessionId}")]
    public async Task<IActionResult> DeleteSession(int sessionId)
        => Ok(await _mediator.Send(new DeleteTrainingSessionCommand(sessionId)));

    [HttpPost]
    [Route("TrainingApi/EnrollHandyman")]
    public async Task<IActionResult> EnrollHandyman([FromBody] EnrollHandymanCommand command)
        => Ok(await _mediator.Send(command));

    [HttpPost]
    [Route("TrainingApi/RecordAttendance")]
    public async Task<IActionResult> RecordAttendance([FromBody] RecordAttendanceCommand command)
        => Ok(await _mediator.Send(command));

    [HttpPost]
    [Route("TrainingApi/AssignGrade")]
    public async Task<IActionResult> AssignGrade([FromBody] AssignGradeCommand command)
        => Ok(await _mediator.Send(command));
}
