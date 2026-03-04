using FluentValidation;

namespace HandymanServices.Application.Features.User.Commands;

public class LoginCommandValidator : AbstractValidator<LoginCommand>
{
    public LoginCommandValidator()
    {
        RuleFor(x => x.Email).NotEmpty().EmailAddress();
        RuleFor(x => x.Password).NotEmpty();
    }
}

public class RegisterCommandValidator : AbstractValidator<RegisterCommand>
{
    public RegisterCommandValidator()
    {
        RuleFor(x => x.Fname).NotEmpty().MaximumLength(50);
        RuleFor(x => x.Lname).NotEmpty().MaximumLength(50);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(100);
        RuleFor(x => x.Password).NotEmpty().MaximumLength(50);
        RuleFor(x => x.Role).NotEmpty().Must(r => r == "Handyman" || r == "Customer" || r == "Admin" || r == "Institute")
            .WithMessage("Role must be Handyman, Customer, Admin, or Institute");
    }
}
