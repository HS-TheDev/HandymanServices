using FluentValidation;
using HandymanServices.Application.Interfaces;

namespace HandymanServices.Application.Features.Customer.Queries.GetAvailableHandymen;

public class GetAvailableHandymenQueryValidator : AbstractValidator<GetAvailableHandymenQuery>
{
    public GetAvailableHandymenQueryValidator()
    {
        RuleFor(x => x.CustomerId).NotEmpty().WithMessage("CustomerID is required");
        RuleFor(x => x.SubServiceIds).NotEmpty().WithMessage("At least one service required");
        RuleFor(x => x.TotalHours).GreaterThan(0).WithMessage("Total hours must be greater than 0");
        RuleFor(x => x.ScheduleDates).NotEmpty().WithMessage("At least one slot required");
        RuleFor(x => x.Lat).InclusiveBetween(-90, 90).WithMessage("Latitude must be between -90 and 90");
        RuleFor(x => x.Lng).InclusiveBetween(-180, 180).WithMessage("Longitude must be between -180 and 180");
    }
}
