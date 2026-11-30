using RetroGames.Services;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi.Mappers;

public static class JogoMapper
{
    public static (
        string? Nome,
        int? IdPlataforma,
        int? IdGenero,
        int Limite,
        int Deslocamento) ParaFiltro(this ListarJogoRequestApiModel requisicao)
    {
        return (
            requisicao.Busca,
            requisicao.IdPlataforma,
            requisicao.IdGenero,
            requisicao.TamanhoPagina,
            (requisicao.Pagina - 1) * requisicao.TamanhoPagina);
    }

    public static IReadOnlyList<ListarJogoResponseApiModel> ParaResponse(
        this IReadOnlyList<JogoDetalheServiceModel> jogos)
    {
        return jogos
            .Select(jogo => new ListarJogoResponseApiModel
            {
                Id = jogo.Jogo.Id,
                Nome = jogo.Jogo.Nome,
                Ano = jogo.Jogo.AnoLancamento,
                Preco = jogo.Jogo.Preco,
                Estoque = jogo.Jogo.Estoque,
                Ativo = jogo.Jogo.Ativo,
                NomePlataforma = jogo.NomePlataforma,
                DescricaoCondicao = jogo.DescricaoCondicao,
                NomesGeneros = jogo.Generos
                    .Select(genero => genero.Nome)
                    .ToList(),
            })
            .ToList();
    }

    public static ListarPorIdJogoResponseApiModel ParaResponse(
        this JogoDetalheServiceModel jogo)
    {
        return new ListarPorIdJogoResponseApiModel
        {
            Id = jogo.Jogo.Id,
            Nome = jogo.Jogo.Nome,
            Ano = jogo.Jogo.AnoLancamento,
            Preco = jogo.Jogo.Preco,
            Estoque = jogo.Jogo.Estoque,
            Ativo = jogo.Jogo.Ativo,
            NomePlataforma = jogo.NomePlataforma,
            DescricaoCondicao = jogo.DescricaoCondicao,
            NomesGeneros = jogo.Generos
                .Select(genero => genero.Nome)
                .ToList(),
            Descricao = jogo.Jogo.Descricao,
            IdPlataforma = jogo.Jogo.IdPlataforma,
            IdCondicaoJogo = jogo.Jogo.IdCondicaoJogo,
            Generos = jogo.Generos
                .Select(genero => genero.ParaResponse())
                .ToList(),
        };
    }
}
