using MediatR;

namespace HandymanServices.Application.Features.Booking.Queries.GetBookingsByHandyman;

public record GetBookingsByHandymanQuery(string HandymanId) : IRequest<object>;
