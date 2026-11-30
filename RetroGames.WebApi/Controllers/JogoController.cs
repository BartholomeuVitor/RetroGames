using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;
using RetroGames.WebApi.Mappers;

namespace RetroGames.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class JogoController : ControllerBase
{
    private readonly IJogoService _jogoService;

    public JogoController(IJogoService jogoService)
    {
        _jogoService = jogoService;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> Listar([FromQuery] ListarJogoRequestApiModel requisicao)
    {
        var (nome, idPlataforma, idGenero, limite, deslocamento) = requisicao.ParaFiltro();
        var (jogos, totalRegistros) = await _jogoService.ListarAsync(
            nome,
            idPlataforma,
            idGenero,
            limite,
            deslocamento);

        var pagina = new PaginaResponseApiModel<ListarJogoResponseApiModel>
        {
            Itens = jogos.ParaResponse(),
            Pagina = requisicao.Pagina,
            TamanhoPagina = requisicao.TamanhoPagina,
            TotalItens = totalRegistros,
            TotalPaginas = (int)Math.Ceiling(
                (double)totalRegistros / requisicao.TamanhoPagina),
        };

        return Ok(new RetroGamesResponseApiModel<PaginaResponseApiModel<ListarJogoResponseApiModel>>
        {
            ResponseCode = ResponseCodes.SUCESSO,
            ErrorMessage = null,
            Data = pagina,
        });
    }

    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<IActionResult> ListarPorId(int id)
    {
        var jogo = await _jogoService.BuscarPorIdAsync(id);

        return Ok(new RetroGamesResponseApiModel<ListarPorIdJogoResponseApiModel>
        {
            ResponseCode = ResponseCodes.SUCESSO,
            ErrorMessage = null,
            Data = jogo.ParaResponse(),
        });
    }
}
