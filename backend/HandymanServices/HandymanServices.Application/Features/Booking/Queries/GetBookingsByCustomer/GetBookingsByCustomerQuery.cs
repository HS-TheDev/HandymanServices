using MediatR;

namespace HandymanServices.Application.Features.Booking.Queries.GetBookingsByCustomer;

public record GetBookingsByCustomerQuery(string CustomerId) : IRequest<object>;
