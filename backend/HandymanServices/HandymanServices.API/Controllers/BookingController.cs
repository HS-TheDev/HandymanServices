using HandymanServices.Application.Features.Booking.Commands;
using HandymanServices.Application.Features.Booking.Queries.GetBookingsByCustomer;
using HandymanServices.Application.Features.Booking.Queries.GetBookingsByHandyman;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HandymanServices.API.Controllers;

[ApiController]
[Authorize]
public class BookingController : ControllerBase
{
    private readonly IMediator _mediator;
    public BookingController(IMediator mediator) => _mediator = mediator;

    [HttpGet]
    [Route("BookingApi/{handymanId}")]
    public async Task<IActionResult> GetBookingsByHandyman(string handymanId)
        => Ok(await _mediator.Send(new GetBookingsByHandymanQuery(handymanId)));

    [HttpGet]
    [Route("BookingApi/Customer/{customerId}")]
    public async Task<IActionResult> GetBookingsByCustomer(string customerId)
        => Ok(await _mediator.Send(new GetBookingsByCustomerQuery(customerId)));

    [HttpPost]
    [Route("BookingApi/StartBooking/{reqId}")]
    public async Task<IActionResult> StartBooking(int reqId)
        => Ok(await _mediator.Send(new StartBookingCommand(reqId)));

    [HttpPost]
    [Route("BookingApi/CancelBooking/{reqId}")]
    public async Task<IActionResult> CancelBooking(int reqId)
        => Ok(await _mediator.Send(new CancelBookingCommand(reqId)));

    [HttpPost]
    [Route("BookingApi/FinishBooking/{reqId}")]
    public async Task<IActionResult> FinishBooking(int reqId)
        => Ok(await _mediator.Send(new FinishBookingCommand(reqId)));

    [HttpPost]
    [Route("BookingApi/SubmitRating")]
    public async Task<IActionResult> SubmitRating([FromBody] SubmitRatingCommand command)
        => Ok(await _mediator.Send(command));

    [HttpPost]
    [Route("BookingApi/SubmitMultipleRating")]
    public async Task<IActionResult> SubmitMultipleRating([FromBody] SubmitMultipleRatingCommand command)
        => Ok(await _mediator.Send(command));
}
