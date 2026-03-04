using FluentValidation;

namespace HandymanServices.Application.Features.Booking.Commands;

public class SubmitRatingCommandValidator : AbstractValidator<SubmitRatingCommand>
{
    public SubmitRatingCommandValidator()
    {
        RuleFor(x => x.ReqId).GreaterThan(0).WithMessage("ReqId must be positive.");

        When(x => x.HandymanRating.HasValue, () =>
            RuleFor(x => x.HandymanRating!.Value)
                .InclusiveBetween(1, 5).WithMessage("HandymanRating must be between 1 and 5."));

        When(x => x.CustomerRating.HasValue, () =>
            RuleFor(x => x.CustomerRating!.Value)
                .InclusiveBetween(1, 5).WithMessage("CustomerRating must be between 1 and 5."));

        When(x => x.Communication.HasValue, () =>
            RuleFor(x => x.Communication!.Value)
                .InclusiveBetween(1, 5).WithMessage("Communication must be between 1 and 5."));

        When(x => x.QualityOfWork.HasValue, () =>
            RuleFor(x => x.QualityOfWork!.Value)
                .InclusiveBetween(1, 5).WithMessage("QualityOfWork must be between 1 and 5."));

        When(x => x.Punctuality.HasValue, () =>
            RuleFor(x => x.Punctuality!.Value)
                .InclusiveBetween(1, 5).WithMessage("Punctuality must be between 1 and 5."));

        When(x => x.Professionalism.HasValue, () =>
            RuleFor(x => x.Professionalism!.Value)
                .InclusiveBetween(1, 5).WithMessage("Professionalism must be between 1 and 5."));
    }
}
