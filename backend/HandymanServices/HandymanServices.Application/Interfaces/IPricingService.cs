using HandymanServices.Domain.Enums;

namespace HandymanServices.Application.Interfaces;

public class PricingResult
{
    public decimal PeakHoursMultiplier { get; set; }
    public decimal UrgentMultiplier { get; set; }
    public decimal TotalMultiplier { get; set; }
    public bool IsPeakHours { get; set; }
    public PeakLevel PeakLevel { get; set; }
    public string PeakLevelDisplay => PeakLevel.ToDisplayString();
}

public interface IPricingService
{
    PricingResult Calculate(int busyHandymanCount, bool isUrgent);
}
