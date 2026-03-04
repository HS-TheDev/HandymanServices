using FluentValidation;

namespace HandymanServices.Application.Features.SubServices.Commands;

public class CreateSubServiceCommandValidator : AbstractValidator<CreateSubServiceCommand>
{
    public CreateSubServiceCommandValidator()
    {
        RuleFor(x => x.ServiceId).GreaterThan(0);
        RuleFor(x => x.SubServiceName).NotEmpty().MaximumLength(50);
        RuleFor(x => x.BasePrice).GreaterThanOrEqualTo(0);
    }
}
