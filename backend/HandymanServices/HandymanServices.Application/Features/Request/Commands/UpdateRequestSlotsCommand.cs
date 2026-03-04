using MediatR;

namespace HandymanServices.Application.Features.Request.Commands;

public record UpdateRequestSlotsCommand : IRequest<object>
{
    public int ReqId { get; init; }
    public List<RequestSlotData> Slots { get; init; } = new();
}

public record RequestSlotData
{
    public DateTime ServiceDate { get; init; }
    public int SlotId { get; init; }
}
