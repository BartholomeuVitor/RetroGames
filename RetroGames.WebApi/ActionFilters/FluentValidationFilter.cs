using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Mvc.Formatters;
using RetroGames.WebApi.ApiModels;
using System.Text.Json;

namespace RetroGames.WebApi.ActionFilters;

public class FluentValidationFilter : IAsyncActionFilter, IOrderedFilter
{
    private readonly IServiceProvider _provider;

    public int Order => -3000;

    public FluentValidationFilter(IServiceProvider provider)
    {
        _provider = provider;
    }

    public async Task OnActionExecutionAsync(
        ActionExecutingContext context,
        ActionExecutionDelegate proximo)
    {
        foreach (var parametro in context.ActionDescriptor.Parameters)
        {
            context.ActionArguments.TryGetValue(parametro.Name, out var argumento);

            if (argumento is null)
            {
                var possuiErroDeParsing = context.ModelState.Values
                    .SelectMany(estado => estado.Errors)
                    .Any(erro => erro.Exception is JsonException or InputFormatterException);
                if (possuiErroDeParsing)
                {
                    await proximo();
                    return;
                }

                context.Result = new BadRequestObjectResult(
                    new RetroGamesResponseApiModel<Dictionary<string, string[]>>
                    {
                        ResponseCode = ResponseCodes.MODEL_NULL.Code,
                        ErrorMessage = ResponseCodes.MODEL_NULL.DefaultMessage,
                        Data = null,
                    });
                return;
            }

            var tipoValidator = typeof(IValidator<>).MakeGenericType(argumento.GetType());
            if (_provider.GetService(tipoValidator) is not IValidator validator)
            {
                continue;
            }

            var resultado = await validator.ValidateAsync(
                new ValidationContext<object>(argumento),
                context.HttpContext.RequestAborted);

            if (resultado.IsValid)
            {
                continue;
            }

            var erros = resultado.Errors
                .GroupBy(erro => ParaCamelCase(erro.PropertyName))
                .ToDictionary(
                    grupo => grupo.Key,
                    grupo => grupo.Select(erro => erro.ErrorMessage).ToArray());

            context.Result = new BadRequestObjectResult(
                new RetroGamesResponseApiModel<Dictionary<string, string[]>>
                {
                    ResponseCode = ResponseCodes.MODEL_STATE_INVALIDO.Code,
                    ErrorMessage = ResponseCodes.MODEL_STATE_INVALIDO.DefaultMessage,
                    Data = erros,
                });
            return;
        }

        await proximo();
    }

    internal static string ParaCamelCase(string nome)
    {
        return string.Join('.', nome.Split('.').Select(parte =>
            parte.Length == 0 ? parte : char.ToLowerInvariant(parte[0]) + parte[1..]));
    }
}
