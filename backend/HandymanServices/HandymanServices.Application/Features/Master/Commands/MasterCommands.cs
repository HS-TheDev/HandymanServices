using MediatR;

namespace HandymanServices.Application.Features.Master.Commands;

public record PromoteToMasterCommand(string HandymanId) : IRequest<object>;
