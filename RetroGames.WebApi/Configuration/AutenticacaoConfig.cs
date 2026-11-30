using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi.Configuration;

public static class AutenticacaoConfig
{
    public static IServiceCollection AddAutenticacaoPorCookie(
        this IServiceCollection services)
    {
        services
            .AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
            .AddCookie(opcoes =>
            {
                opcoes.Cookie.Name = "retrogames.sessao";
                opcoes.Cookie.HttpOnly = true;
                opcoes.Cookie.SameSite = SameSiteMode.Strict;
                opcoes.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
                opcoes.ExpireTimeSpan = TimeSpan.FromHours(2);
                opcoes.SlidingExpiration = true;
                opcoes.Events = new CookieAuthenticationEvents
                {
                    OnRedirectToLogin = contexto => EscreverErroAsync(
                        contexto.HttpContext,
                        StatusCodes.Status401Unauthorized,
                        ResponseCodes.NAO_AUTENTICADO),
                    OnRedirectToAccessDenied = contexto => EscreverErroAsync(
                        contexto.HttpContext,
                        StatusCodes.Status403Forbidden,
                        ResponseCodes.ACESSO_NEGADO),
                };
            });

        return services;
    }

    private static Task EscreverErroAsync(
        HttpContext contexto,
        int statusCode,
        (int Code, string DefaultMessage) erro)
    {
        contexto.Response.StatusCode = statusCode;
        return contexto.Response.WriteAsJsonAsync(new RetroGamesResponseApiModel
        {
            ResponseCode = erro.Code,
            ErrorMessage = erro.DefaultMessage,
        });
    }
}
