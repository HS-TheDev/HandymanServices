using FluentValidation;

namespace HandymanServices.Application.Features.Request.Commands;

public class SendServiceRequestCommandValidator : AbstractValidator<SendServiceRequestCommand>
{
    public SendServiceRequestCommandValidator()
    {
        RuleFor(x => x.CustomerId).NotEmpty().WithMessage("CustomerId is required.");
        RuleFor(x => x.HandymanId).NotEmpty().WithMessage("HandymanId is required.");
        RuleFor(x => x.SubServiceIds).NotEmpty().WithMessage("At least one sub-service must be selected.");
        RuleFor(x => x.ScheduleDates).NotEmpty().WithMessage("At least one schedule date is required.");
    }
}
