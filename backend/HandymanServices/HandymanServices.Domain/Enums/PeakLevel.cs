namespace HandymanServices.Domain.Enums;

public enum PeakLevel
{
    Normal,
    MediumPeak,
    HighPeak
}

public static class PeakLevelExtensions
{
    public static string ToDisplayString(this PeakLevel level) => level switch
    {
        PeakLevel.MediumPeak => "Medium Peak",
        PeakLevel.HighPeak   => "High Peak",
        _                    => "Normal"
    };
}
