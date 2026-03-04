using FluentValidation;

namespace HandymanServices.Application.Features.Customer.Queries.GetHandymenForContract;

public class GetHandymenForContractQueryValidator : AbstractValidator<GetHandymenForContractQuery>
{
    public GetHandymenForContractQueryValidator()
    {
        RuleFor(x => x.CustomerId).NotEmpty().WithMessage("CustomerID is required");
        RuleFor(x => x.SubServiceIds).NotEmpty().WithMessage("At least one service required");
        RuleFor(x => x.StartDate).LessThan(x => x.EndDate).WithMessage("StartDate must be before EndDate");
        RuleFor(x => x.TotalDays).GreaterThan(0).WithMessage("TotalDays must be greater than 0");
        RuleFor(x => x.Lat).InclusiveBetween(-90, 90);
        RuleFor(x => x.Lng).InclusiveBetween(-180, 180);
    }
}
