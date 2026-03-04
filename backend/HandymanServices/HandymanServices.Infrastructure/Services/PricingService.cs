using HandymanServices.Application.Interfaces;
using HandymanServices.Domain.Enums;

namespace HandymanServices.Infrastructure.Services;

public class PricingService : IPricingService
{
    public PricingResult Calculate(int busyHandymanCount, bool isUrgent)
    {
        decimal peakHoursMultiplier;
        bool isPeakHours;
        PeakLevel peakLevel;

        if (busyHandymanCount >= 5)
        {
            peakHoursMultiplier = 2m;
            isPeakHours = true;
            peakLevel = PeakLevel.HighPeak;
        }
        else if (busyHandymanCount >= 1)
        {
            peakHoursMultiplier = 1.5m;
            isPeakHours = true;
            peakLevel = PeakLevel.MediumPeak;
        }
        else
        {
            peakHoursMultiplier = 1m;
            isPeakHours = false;
            peakLevel = PeakLevel.Normal;
        }

        decimal urgentMultiplier = isUrgent ? 2m : 1m;
        decimal totalMultiplier = peakHoursMultiplier * urgentMultiplier;

        return new PricingResult
        {
            PeakHoursMultiplier = peakHoursMultiplier,
            UrgentMultiplier = urgentMultiplier,
            TotalMultiplier = totalMultiplier,
            IsPeakHours = isPeakHours,
            PeakLevel = peakLevel
        };
    }
}
