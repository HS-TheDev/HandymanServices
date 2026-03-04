using FluentValidation;

namespace HandymanServices.Application.Features.Booking.Commands;

public class SubmitMultipleRatingCommandValidator : AbstractValidator<SubmitMultipleRatingCommand>
{
    public SubmitMultipleRatingCommandValidator()
    {
        RuleFor(x => x.ReqId).GreaterThan(0).WithMessage("ReqId must be positive.");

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

        When(x => x.CustomerCommunication.HasValue, () =>
            RuleFor(x => x.CustomerCommunication!.Value)
                .InclusiveBetween(1, 5).WithMessage("CustomerCommunication must be between 1 and 5."));

        When(x => x.CustomerCooperation.HasValue, () =>
            RuleFor(x => x.CustomerCooperation!.Value)
                .InclusiveBetween(1, 5).WithMessage("CustomerCooperation must be between 1 and 5."));
    }
}
