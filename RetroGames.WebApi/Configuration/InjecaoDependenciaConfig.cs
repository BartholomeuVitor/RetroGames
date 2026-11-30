using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using RetroGames.Model.Model;
using RetroGames.Repository;
using RetroGames.Services;

namespace RetroGames.WebApi.Configuration;

public static class InjecaoDependenciaConfig
{
    public static IServiceCollection AddRepositorios(
        this IServiceCollection services,
        string connectionString)
    {
        services.AddSingleton(new RepositoryConfig
        {
            ConnectionString = connectionString,
        });

        services.AddScoped<CondicaoJogoRepository>();
        services.AddScoped<ICondicaoJogoRepository>(
            provider => provider.GetRequiredService<CondicaoJogoRepository>());
        services.AddScoped<UsuarioRepository>();
        services.AddScoped<IUsuarioRepository>(
            provider => provider.GetRequiredService<UsuarioRepository>());
        services.AddScoped<GeneroRepository>();
        services.AddScoped<IGeneroRepository>(
            provider => provider.GetRequiredService<GeneroRepository>());
        services.AddScoped<JogoRepository>();
        services.AddScoped<IJogoRepository>(
            provider => provider.GetRequiredService<JogoRepository>());
        services.AddScoped<JogoGeneroRepository>();
        services.AddScoped<IJogoGeneroRepository>(
            provider => provider.GetRequiredService<JogoGeneroRepository>());
        services.AddScoped<PlataformaRepository>();
        services.AddScoped<IPlataformaRepository>(
            provider => provider.GetRequiredService<PlataformaRepository>());
        services.AddScoped<RepositorySet>();
        services.AddScoped<IRepositorySet>(
            provider => provider.GetRequiredService<RepositorySet>());

        return services;
    }

    public static IServiceCollection AddServicosDeNegocio(this IServiceCollection services)
    {
        services.AddScoped<IPasswordHasher<Usuario>, PasswordHasher<Usuario>>();
        services.AddScoped<AutenticacaoService>();
        services.AddScoped<IAutenticacaoService>(
            provider => provider.GetRequiredService<AutenticacaoService>());
        services.AddScoped<CondicaoJogoService>();
        services.AddScoped<ICondicaoJogoService>(
            provider => provider.GetRequiredService<CondicaoJogoService>());
        services.AddScoped<GeneroService>();
        services.AddScoped<IGeneroService>(
            provider => provider.GetRequiredService<GeneroService>());
        services.AddScoped<JogoService>();
        services.AddScoped<IJogoService>(
            provider => provider.GetRequiredService<JogoService>());
        services.AddScoped<PlataformaService>();
        services.AddScoped<IPlataformaService>(
            provider => provider.GetRequiredService<PlataformaService>());

        return services;
    }
}
