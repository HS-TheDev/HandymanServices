using HandymanServices.Application.Features.Booking.Commands;
using HandymanServices.Infrastructure.Persistence;
using HandymanServices.Infrastructure.Persistence.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Features.Booking.Commands;

public class StartBookingHandler : IRequestHandler<StartBookingCommand, object>
{
    private readonly HandymanDbContext _db;
    public StartBookingHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(StartBookingCommand request, CancellationToken cancellationToken)
    {
        var booking = await _db.Requests.FirstOrDefaultAsync(r => r.ReqId == request.ReqId, cancellationToken);
        if (booking == null) return new { success = false, message = "Booking not found" };
        booking.Status = "Ongoing";
        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Booking started" };
    }
}

public class CancelBookingHandler : IRequestHandler<CancelBookingCommand, object>
{
    private readonly HandymanDbContext _db;
    public CancelBookingHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(CancelBookingCommand request, CancellationToken cancellationToken)
    {
        var booking = await _db.Requests.FirstOrDefaultAsync(r => r.ReqId == request.ReqId, cancellationToken);
        if (booking == null) return new { success = false, message = "Booking not found" };
        booking.Status = "Cancelled";
        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Booking cancelled" };
    }
}

public class FinishBookingHandler : IRequestHandler<FinishBookingCommand, object>
{
    private readonly HandymanDbContext _db;
    public FinishBookingHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(FinishBookingCommand request, CancellationToken cancellationToken)
    {
        var booking = await _db.Requests.FirstOrDefaultAsync(r => r.ReqId == request.ReqId, cancellationToken);
        if (booking == null) return new { success = false, message = "Booking not found" };
        booking.Status = "Completed";
        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Booking completed" };
    }
}

public class SubmitRatingHandler : IRequestHandler<SubmitRatingCommand, object>
{
    private readonly HandymanDbContext _db;
    public SubmitRatingHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(SubmitRatingCommand request, CancellationToken cancellationToken)
    {
        var existingRating = await _db.Ratings.FirstOrDefaultAsync(r => r.ReqId == request.ReqId, cancellationToken);
        if (existingRating != null)
        {
            if (request.HandymanRating.HasValue) existingRating.HandymanRating = (int?)request.HandymanRating;
            if (request.CustomerRating.HasValue) existingRating.CustomerRating = (int?)request.CustomerRating;
        }
        else
        {
            _db.Ratings.Add(new Rating
            {
                ReqId = request.ReqId,
                HandymanRating = (int?)request.HandymanRating,
                CustomerRating = (int?)request.CustomerRating
            });
        }

        if (request.SubServiceRatings?.Any() == true)
        {
            var multiRating = await _db.MultipleRatings.FirstOrDefaultAsync(r => r.ReqId == request.ReqId, cancellationToken);
            if (multiRating == null)
            {
                multiRating = new MultipleRating { ReqId = request.ReqId };
                _db.MultipleRatings.Add(multiRating);
            }
            if (request.Communication.HasValue) multiRating.Communication = (int?)request.Communication;
            if (request.QualityOfWork.HasValue) multiRating.QualityOfWork = (int?)request.QualityOfWork;
            if (request.Punctuality.HasValue) multiRating.Punctuality = (int?)request.Punctuality;
            if (request.Professionalism.HasValue) multiRating.Professionalism = (int?)request.Professionalism;
            if (request.CustomerCommunication.HasValue) multiRating.CustomerCommunication = (int?)request.CustomerCommunication;
            if (request.CustomerCooperation.HasValue) multiRating.CustomerCooperation = (int?)request.CustomerCooperation;

            foreach (var item in request.SubServiceRatings)
            {
                multiRating.SubserviceRatings.Add(new SubserviceRating
                {
                    SubId = item.SubId,
                    Rating = (double)item.Rating
                });
            }
        }

        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Rating submitted" };
    }
}

public class SubmitMultipleRatingHandler : IRequestHandler<SubmitMultipleRatingCommand, object>
{
    private readonly HandymanDbContext _db;
    public SubmitMultipleRatingHandler(HandymanDbContext db) => _db = db;

    public async Task<object> Handle(SubmitMultipleRatingCommand request, CancellationToken cancellationToken)
    {
        var multiRating = await _db.MultipleRatings.FirstOrDefaultAsync(r => r.ReqId == request.ReqId, cancellationToken);
        if (multiRating == null)
        {
            multiRating = new MultipleRating { ReqId = request.ReqId };
            _db.MultipleRatings.Add(multiRating);
        }
        if (request.Communication.HasValue) multiRating.Communication = (int?)request.Communication;
        if (request.QualityOfWork.HasValue) multiRating.QualityOfWork = (int?)request.QualityOfWork;
        if (request.Punctuality.HasValue) multiRating.Punctuality = (int?)request.Punctuality;
        if (request.Professionalism.HasValue) multiRating.Professionalism = (int?)request.Professionalism;
        if (request.CustomerCommunication.HasValue) multiRating.CustomerCommunication = (int?)request.CustomerCommunication;
        if (request.CustomerCooperation.HasValue) multiRating.CustomerCooperation = (int?)request.CustomerCooperation;

        await _db.SaveChangesAsync(cancellationToken);
        return new { success = true, message = "Multiple rating submitted" };
    }
}
