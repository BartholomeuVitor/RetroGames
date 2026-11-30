using Microsoft.AspNetCore.Http;
using RetroGames.Model.Constantes;
using RetroGames.Services;
using RetroGames.WebApi.Extensions;

namespace RetroGames.WebApi.Services;

public class UsuarioAtualService : IUsuarioAtualService
{
    private readonly IHttpContextAccessor _contexto;

    public UsuarioAtualService(IHttpContextAccessor contexto)
    {
        _contexto = contexto;
    }

    public bool EstaAutenticado =>
        _contexto.HttpContext?.User.Identity?.IsAuthenticated == true;

    public int? IdUsuario
    {
        get
        {
            var usuario = _contexto.HttpContext?.User;
            return usuario?.Identity?.IsAuthenticated == true
                ? usuario.ObterIdUsuario()
                : null;
        }
    }

    public bool EhAdministrador =>
        _contexto.HttpContext?.User.IsInRole(Perfis.Administrador) == true;
}
