using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;
using RetroGames.WebApi.Configuration;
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
        var (nome, idPlataforma, idGenero, incluirInativos, limite, deslocamento) =
            requisicao.ParaFiltro();
        var (jogos, totalRegistros) = await _jogoService.ListarAsync(
            nome,
            idPlataforma,
            idGenero,
            incluirInativos,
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

    [HttpPost]
    [Authorize(Policy = Politicas.Administrador)]
    public async Task<IActionResult> Inserir(InserirJogoRequestApiModel request)
    {
        var criado = await _jogoService.InserirAsync(
            request.ParaModel(),
            request.IdsGeneros);
        var detalhe = await _jogoService.BuscarPorIdAsync(criado.Id);

        return CreatedAtAction(
            nameof(ListarPorId),
            new { id = criado.Id },
            new RetroGamesResponseApiModel<ListarPorIdJogoResponseApiModel>
            {
                ResponseCode = ResponseCodes.SUCESSO,
                ErrorMessage = null,
                Data = detalhe.ParaResponse(),
            });
    }

    [HttpPut("{id:int}")]
    [Authorize(Policy = Politicas.Administrador)]
    public async Task<IActionResult> Alterar(int id, AlterarJogoRequestApiModel request)
    {
        await _jogoService.AlterarAsync(
            request.ParaModel(id),
            request.IdsGeneros);
        var detalhe = await _jogoService.BuscarPorIdAsync(id);

        return Ok(new RetroGamesResponseApiModel<ListarPorIdJogoResponseApiModel>
        {
            ResponseCode = ResponseCodes.SUCESSO,
            ErrorMessage = null,
            Data = detalhe.ParaResponse(),
        });
    }

    [HttpDelete("{id:int}")]
    [Authorize(Policy = Politicas.Administrador)]
    public async Task<IActionResult> Excluir(int id)
    {
        await _jogoService.DesativarAsync(id);

        return Ok(new RetroGamesResponseApiModel
        {
            ResponseCode = ResponseCodes.SUCESSO,
            ErrorMessage = null,
        });
    }
}
