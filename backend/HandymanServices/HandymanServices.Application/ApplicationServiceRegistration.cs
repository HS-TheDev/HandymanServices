using FluentValidation;
using HandymanServices.Application.Behaviours;
using MediatR;
using Microsoft.Extensions.DependencyInjection;
using System.Reflection;

namespace HandymanServices.Application;

public static class ApplicationServiceRegistration
{
    public static IServiceCollection AddApplicationServices(
        this IServiceCollection services,
        params Assembly[] additionalAssemblies)
    {
        services.AddMediatR(cfg =>
        {
            cfg.RegisterServicesFromAssembly(typeof(AssemblyReference).Assembly);
            foreach (var asm in additionalAssemblies)
                cfg.RegisterServicesFromAssembly(asm);
        });

        services.AddValidatorsFromAssembly(typeof(AssemblyReference).Assembly);

        services.AddTransient(typeof(IPipelineBehavior<,>), typeof(ValidationBehaviour<,>));

        return services;
    }
}


