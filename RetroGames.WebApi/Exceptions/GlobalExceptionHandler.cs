using Microsoft.AspNetCore.Diagnostics;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi.Exceptions;

public class GlobalExceptionHandler : IExceptionHandler
{
    private const string MensagemErroInterno =
        "Ocorreu um erro interno. Tente novamente mais tarde.";

    private readonly ILogger<GlobalExceptionHandler> _logger;

    public GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger)
    {
        _logger = logger;
    }

    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        if (exception is BusinessRuleException businessRuleException)
        {
            httpContext.Response.StatusCode = (int)businessRuleException.Erro.Status;

            await httpContext.Response.WriteAsJsonAsync(
                new RetroGamesResponseApiModel
                {
                    ResponseCode = businessRuleException.Erro.Code,
                    ErrorMessage = businessRuleException.Message,
                },
                cancellationToken);

            return true;
        }

        _logger.LogError(
            exception,
            "Ocorreu uma exceção inesperada ao processar a requisição.");

        httpContext.Response.StatusCode = StatusCodes.Status500InternalServerError;

        await httpContext.Response.WriteAsJsonAsync(
            new RetroGamesResponseApiModel
            {
                ResponseCode = ResponseCodes.ERRO,
                ErrorMessage = MensagemErroInterno,
            },
            cancellationToken);

        return true;
    }
}
