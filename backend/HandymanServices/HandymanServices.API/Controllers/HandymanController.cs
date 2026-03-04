using HandymanServices.Application.Features.Handyman.Commands;
using HandymanServices.Application.Features.Handyman.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HandymanServices.API.Controllers;

[ApiController]
[Authorize]
public class HandymanController : ControllerBase
{
    private readonly IMediator _mediator;
    public HandymanController(IMediator mediator) => _mediator = mediator;

    [HttpPost]
    [Route("HandymanApi/Certificates/Upload")]
    public async Task<IActionResult> UploadCertificate([FromForm] UploadCertificateCommand command)
        => Ok(await _mediator.Send(command));

    [HttpGet]
    [Route("HandymanApi/Certificates/GetByHandyman/{handyman_id}")]
    public async Task<IActionResult> GetCertificatesByHandyman(string handyman_id)
        => Ok(await _mediator.Send(new GetCertificatesByHandymanQuery(handyman_id)));

    [HttpGet]
    [Route("HandymanApi/GetServicesByHandymen")]
    public async Task<IActionResult> GetServicesByHandymen([FromQuery] string handymanId)
        => Ok(await _mediator.Send(new GetServicesByHandymanQuery(handymanId)));

    [HttpGet]
    [Route("HandymanApi/GetAveragePrice")]
    public async Task<IActionResult> GetAveragePrice([FromQuery] int sub_service_id)
        => Ok(await _mediator.Send(new GetAveragePriceQuery(sub_service_id)));

    [HttpGet]
    [Route("HandymanApi/CalculatePrice")]
    public async Task<IActionResult> CalculatePrice([FromQuery] string handyman_id, [FromQuery] int sub_service_id)
        => Ok(await _mediator.Send(new CalculatePriceQuery(handyman_id, sub_service_id)));

    [HttpPut]
    [Route("HandymanApi/UpdatePrice")]
    public async Task<IActionResult> UpdatePrice([FromQuery] int userId, [FromQuery] int subId, [FromQuery] decimal newPrice)
        => Ok(await _mediator.Send(new UpdatePriceCommand(userId, subId, newPrice)));

    [HttpDelete]
    [Route("HandymanApi/DeleteHandymanServiceByUser")]
    public async Task<IActionResult> DeleteHandymanServiceByUser([FromQuery] int userId, [FromQuery] int serviceId)
        => Ok(await _mediator.Send(new DeleteHandymanServiceByUserCommand(userId, serviceId)));

    [HttpDelete]
    [Route("HandymanApi/DeleteHandymanSubserviceByUser")]
    public async Task<IActionResult> DeleteHandymanSubserviceByUser([FromQuery] int userId, [FromQuery] int subId)
        => Ok(await _mediator.Send(new DeleteHandymanSubserviceByUserCommand(userId, subId)));

    [HttpPost]
    [Route("HandymanApi/AddHandymanServices")]
    public async Task<IActionResult> AddHandymanServices([FromBody] List<HandymanServiceItem> services)
        => Ok(await _mediator.Send(new AddHandymanServicesCommand(services)));

    [HttpPut]
    [Route("HandymanApi/UpdateHandymanLocation")]
    public async Task<IActionResult> UpdateHandymanLocation([FromQuery] string handymanId, [FromBody] UpdateHandymanLocationCommand command)
        => Ok(await _mediator.Send(new UpdateHandymanLocationCommand(handymanId, command.Latitude, command.Longitude)));

    [HttpPut]
    [Route("HandymanApi/UpdateHandymanRadius")]
    public async Task<IActionResult> UpdateHandymanRadius([FromQuery] string handymanId, [FromQuery] double radius)
        => Ok(await _mediator.Send(new UpdateHandymanRadiusCommand(handymanId, radius)));
}
