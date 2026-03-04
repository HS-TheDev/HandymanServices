using HandymanServices.Domain.Enums;

namespace HandymanServices.Application.Interfaces;

public interface IGeoService
{
    double CalculateDistanceKm(double lat1, double lon1, double lat2, double lon2);
    bool IsWithinRadius(double customerLat, double customerLon, double handymanLat, double handymanLon, double radiusKm);
}
