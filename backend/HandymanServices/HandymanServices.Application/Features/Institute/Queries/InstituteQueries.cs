using MediatR;

namespace HandymanServices.Application.Features.Institute.Queries;

public record GetInstitutesQuery : IRequest<object>;
public record GetInstituteByIdQuery(int InstituteId) : IRequest<object>;
public record GetInstituteCoursesQuery(int InstituteId) : IRequest<object>;
