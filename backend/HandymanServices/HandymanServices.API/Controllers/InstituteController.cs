using HandymanServices.Application.Features.Institute.Commands;
using HandymanServices.Application.Features.Institute.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HandymanServices.API.Controllers;

[ApiController]
[Authorize]
public class InstituteController : ControllerBase
{
    private readonly IMediator _mediator;
    public InstituteController(IMediator mediator) => _mediator = mediator;

    [HttpGet]
    [Route("InstituteApi/GetInstitutes")]
    public async Task<IActionResult> GetInstitutes()
        => Ok(await _mediator.Send(new GetInstitutesQuery()));

    [HttpGet]
    [Route("InstituteApi/GetInstitute/{instituteId}")]
    public async Task<IActionResult> GetInstituteById(int instituteId)
        => Ok(await _mediator.Send(new GetInstituteByIdQuery(instituteId)));

    [HttpGet]
    [Route("InstituteApi/GetCourses/{instituteId}")]
    public async Task<IActionResult> GetCourses(int instituteId)
        => Ok(await _mediator.Send(new GetInstituteCoursesQuery(instituteId)));

    [HttpPost]
    [Route("InstituteApi/CreateInstitute")]
    public async Task<IActionResult> CreateInstitute([FromBody] CreateInstituteCommand command)
        => Ok(await _mediator.Send(command));

    [HttpPut]
    [Route("InstituteApi/UpdateInstitute")]
    public async Task<IActionResult> UpdateInstitute([FromBody] UpdateInstituteCommand command)
        => Ok(await _mediator.Send(command));

    [HttpDelete]
    [Route("InstituteApi/DeleteInstitute/{instituteId}")]
    public async Task<IActionResult> DeleteInstitute(int instituteId)
        => Ok(await _mediator.Send(new DeleteInstituteCommand(instituteId)));

    [HttpPost]
    [Route("InstituteApi/CreateCourse")]
    public async Task<IActionResult> CreateCourse([FromBody] CreateInstituteCourseCommand command)
        => Ok(await _mediator.Send(command));

    [HttpPut]
    [Route("InstituteApi/UpdateCourse")]
    public async Task<IActionResult> UpdateCourse([FromBody] UpdateInstituteCourseCommand command)
        => Ok(await _mediator.Send(command));

    [HttpDelete]
    [Route("InstituteApi/DeleteCourse/{typeId}")]
    public async Task<IActionResult> DeleteCourse(int typeId)
        => Ok(await _mediator.Send(new DeleteInstituteCourseCommand(typeId)));
}
