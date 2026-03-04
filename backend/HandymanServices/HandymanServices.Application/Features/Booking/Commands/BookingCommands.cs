using MediatR;

namespace HandymanServices.Application.Features.Booking.Commands;

public record StartBookingCommand(int ReqId) : IRequest<object>;
public record CancelBookingCommand(int ReqId) : IRequest<object>;
public record FinishBookingCommand(int ReqId) : IRequest<object>;

public record SubmitRatingCommand : IRequest<object>
{
    public int ReqId { get; init; }
    public decimal? HandymanRating { get; init; }
    public decimal? CustomerRating { get; init; }
    public decimal? Communication { get; init; }
    public decimal? QualityOfWork { get; init; }
    public decimal? Punctuality { get; init; }
    public decimal? Professionalism { get; init; }
    public decimal? CustomerCommunication { get; init; }
    public decimal? CustomerCooperation { get; init; }
    public List<SubServiceRatingItem>? SubServiceRatings { get; init; }
}

public record SubServiceRatingItem(int SubId, decimal Rating);

public record SubmitMultipleRatingCommand : IRequest<object>
{
    public int ReqId { get; init; }
    public decimal? Communication { get; init; }
    public decimal? QualityOfWork { get; init; }
    public decimal? Punctuality { get; init; }
    public decimal? Professionalism { get; init; }
    public decimal? CustomerCommunication { get; init; }
    public decimal? CustomerCooperation { get; init; }
    public List<SubServiceRatingItem>? SubServiceRatings { get; init; }
}
