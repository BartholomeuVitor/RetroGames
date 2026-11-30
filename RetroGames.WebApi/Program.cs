using DotNetEnv;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;
using RetroGames.WebApi.ActionFilters;
using RetroGames.WebApi.Configuration;
using RetroGames.WebApi.Exceptions;
using RetroGames.WebApi.Services;

Env.TraversePath().Load();

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("Default");
if (string.IsNullOrWhiteSpace(connectionString))
{
    throw new InvalidOperationException(
        "A variável ConnectionStrings__Default está ausente ou vazia. " +
        "Configure-a no arquivo .env na raiz do repositório.");
}

builder.Services.AddRepositorios(connectionString);
builder.Services.AddServicosDeNegocio();
builder.Services.AddAutenticacaoPorCookie();
builder.Services.AddAutorizacao();
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<UsuarioAtualService>();
builder.Services.AddScoped<IUsuarioAtualService>(
    provider => provider.GetRequiredService<UsuarioAtualService>());
builder.Services.AddControllers(opcoes =>
{
    opcoes.Filters.Add<FluentValidationFilter>();
    opcoes.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes = true;
});
builder.Services.AddValidatorsFromAssemblyContaining<Program>();
builder.Services.Configure<ApiBehaviorOptions>(opcoes =>
{
    opcoes.InvalidModelStateResponseFactory = contexto =>
    {
        if (contexto.ModelState.TryGetValue(string.Empty, out var errosModeloNulo)
            && errosModeloNulo.Errors.Count > 0)
        {
            return new BadRequestObjectResult(
                new RetroGamesResponseApiModel<Dictionary<string, string[]>>
                {
                    ResponseCode = ResponseCodes.MODEL_NULL.Code,
                    ErrorMessage = ResponseCodes.MODEL_NULL.DefaultMessage,
                    Data = null,
                });
        }

        var nomesParametros = contexto.ActionDescriptor.Parameters
            .Select(parametro => parametro.Name)
            .ToHashSet();

        var erros = contexto.ModelState
            .Where(item => item.Value is { Errors.Count: > 0 }
                && item.Key.Length > 0
                && item.Key != "$"
                && !nomesParametros.Contains(item.Key))
            .ToDictionary(
                item => FluentValidationFilter.ParaCamelCase(item.Key.TrimStart('$', '.')),
                item => item.Value!.Errors
                    .Select(_ => "Valor inválido.")
                    .ToArray());

        return new BadRequestObjectResult(
            new RetroGamesResponseApiModel<Dictionary<string, string[]>>
            {
                ResponseCode = ResponseCodes.MODEL_STATE_INVALIDO.Code,
                ErrorMessage = ResponseCodes.MODEL_STATE_INVALIDO.DefaultMessage,
                Data = erros,
            });
    };
});
builder.Services.AddOpenApi();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();

var app = builder.Build();

var emailAdminInicial = app.Configuration["AdminInicial:Email"];
var senhaAdminInicial = app.Configuration["AdminInicial:Senha"];
if (string.IsNullOrWhiteSpace(emailAdminInicial)
    || string.IsNullOrWhiteSpace(senhaAdminInicial))
{
    throw new InvalidOperationException(
        "As variáveis AdminInicial__Email e AdminInicial__Senha estão ausentes ou vazias. " +
        "Configure-as no arquivo .env na raiz do repositório.");
}

using (var escopo = app.Services.CreateScope())
{
    var autenticacaoService = escopo.ServiceProvider
        .GetRequiredService<IAutenticacaoService>();
    await autenticacaoService.GarantirAdministradorInicialAsync(
        emailAdminInicial,
        senhaAdminInicial);
}

app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi().AllowAnonymous();
    app.UseSwaggerUI(options =>
        options.SwaggerEndpoint("/openapi/v1.json", "RetroGames API v1"));
}

app.UseHttpsRedirection();

app.UseAuthentication();

app.UseAuthorization();

app.MapControllers();

app.Run();
