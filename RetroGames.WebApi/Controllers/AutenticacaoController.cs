using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;
using RetroGames.WebApi.Extensions;

namespace RetroGames.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AutenticacaoController : ControllerBase
{
    private readonly IAutenticacaoService _autenticacaoService;

    public AutenticacaoController(IAutenticacaoService autenticacaoService)
    {
        _autenticacaoService = autenticacaoService;
    }

    [HttpPost("cadastrar")]
    [AllowAnonymous]
    public async Task<IActionResult> Cadastrar(CadastrarClienteRequestApiModel requisicao)
    {
        var usuario = await _autenticacaoService.CadastrarClienteAsync(
            requisicao.Nome,
            requisicao.Email,
            requisicao.Senha);

        var principal = usuario.ParaClaimsPrincipal();
        await HttpContext.SignInAsync(
            CookieAuthenticationDefaults.AuthenticationScheme,
            principal);

        return CreatedAtAction(
            nameof(Eu),
            routeValues: null,
            value: new RetroGamesResponseApiModel<UsuarioLogadoResponseApiModel>
            {
                ResponseCode = ResponseCodes.SUCESSO,
                ErrorMessage = null,
                Data = ParaResponse(principal),
            });
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login(LoginRequestApiModel requisicao)
    {
        var usuario = await _autenticacaoService.AutenticarAsync(
            requisicao.Email,
            requisicao.Senha);
        if (usuario is null)
        {
            return Unauthorized(new RetroGamesResponseApiModel
            {
                ResponseCode = ResponseCodes.CREDENCIAIS_INVALIDAS.Code,
                ErrorMessage = ResponseCodes.CREDENCIAIS_INVALIDAS.DefaultMessage,
            });
        }

        var principal = usuario.ParaClaimsPrincipal();
        await HttpContext.SignInAsync(
            CookieAuthenticationDefaults.AuthenticationScheme,
            principal);

        return Ok(new RetroGamesResponseApiModel<UsuarioLogadoResponseApiModel>
        {
            ResponseCode = ResponseCodes.SUCESSO,
            ErrorMessage = null,
            Data = ParaResponse(principal),
        });
    }

    [HttpPost("logout")]
    [Authorize]
    public async Task<IActionResult> Logout()
    {
        await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);

        return Ok(new RetroGamesResponseApiModel
        {
            ResponseCode = ResponseCodes.SUCESSO,
            ErrorMessage = null,
        });
    }

    [HttpGet("eu")]
    [Authorize]
    public IActionResult Eu()
    {
        return Ok(new RetroGamesResponseApiModel<UsuarioLogadoResponseApiModel>
        {
            ResponseCode = ResponseCodes.SUCESSO,
            ErrorMessage = null,
            Data = ParaResponse(User),
        });
    }

    private static UsuarioLogadoResponseApiModel ParaResponse(ClaimsPrincipal usuario)
    {
        return new UsuarioLogadoResponseApiModel
        {
            Id = usuario.ObterIdUsuario(),
            Nome = ObterClaimObrigatoria(usuario, ClaimTypes.Name),
            Email = ObterClaimObrigatoria(usuario, ClaimTypes.Email),
            Perfil = ObterClaimObrigatoria(usuario, ClaimTypes.Role),
        };
    }

    private static string ObterClaimObrigatoria(ClaimsPrincipal usuario, string tipo)
    {
        return usuario.FindFirst(tipo)?.Value
            ?? throw new InvalidOperationException(
                "A sessão autenticada não contém os dados necessários do usuário.");
    }
}
