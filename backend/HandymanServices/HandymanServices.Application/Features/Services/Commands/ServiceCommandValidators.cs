using FluentValidation;

namespace HandymanServices.Application.Features.Services.Commands;

public class CreateServiceCommandValidator : AbstractValidator<CreateServiceCommand>
{
    public CreateServiceCommandValidator()
    {
        RuleFor(x => x.ServiceName).NotEmpty().MaximumLength(50);
    }
}
