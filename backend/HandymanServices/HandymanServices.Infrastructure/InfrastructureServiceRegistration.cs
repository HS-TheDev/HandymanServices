using HandymanServices.Application.Interfaces;
using HandymanServices.Infrastructure.Persistence;
using HandymanServices.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace HandymanServices.Infrastructure;

public static class InfrastructureServiceRegistration
{
    public static IServiceCollection AddInfrastructureServices(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.AddDbContext<HandymanDbContext>(options =>
            options.UseSqlServer(configuration.GetConnectionString("DefaultConnection")));

        services.AddScoped<IGeoService, GeoService>();
        services.AddScoped<IImageService, ImageService>();
        services.AddScoped<IPricingService, PricingService>();
        services.AddScoped<IAvailabilityService, AvailabilityService>();

        return services;
    }
}
