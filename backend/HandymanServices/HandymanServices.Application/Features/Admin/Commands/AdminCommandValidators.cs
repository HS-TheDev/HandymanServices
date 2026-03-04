using FluentValidation;

namespace HandymanServices.Application.Features.Admin.Commands;

public class UpdateBoostConfigurationCommandValidator : AbstractValidator<UpdateExperienceTierCommand>
{
    public UpdateBoostConfigurationCommandValidator()
    {
        RuleFor(x => x.ExptierId).GreaterThan(0);
        RuleFor(x => x.BoostPercentage).GreaterThanOrEqualTo(0).When(x => x.BoostPercentage.HasValue);
    }
}
