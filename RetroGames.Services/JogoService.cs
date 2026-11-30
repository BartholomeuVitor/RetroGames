using System.Transactions;
using RetroGames.Model.Model;
using RetroGames.Repository;

namespace RetroGames.Services;

public class JogoService : IJogoService
{
    private readonly IRepositorySet _repositorio;
    private readonly IUsuarioAtualService _usuarioAtual;

    public JogoService(IRepositorySet repositorio, IUsuarioAtualService usuarioAtual)
    {
        _repositorio = repositorio;
        _usuarioAtual = usuarioAtual;
    }

    public async Task<(IReadOnlyList<JogoDetalheServiceModel> Jogos, long TotalRegistros)> ListarAsync(
        string? nome,
        int? idPlataforma,
        int? idGenero,
        bool incluirInativos,
        int limite,
        int deslocamento)
    {
        IReadOnlyCollection<int>? idsJogos = null;
        if (idGenero.HasValue)
        {
            var vinculos = await _repositorio.JogoGenero.ListarAsync();
            idsJogos = vinculos
                .Where(vinculo => vinculo.IdGenero == idGenero.Value)
                .Select(vinculo => vinculo.IdJogo)
                .Distinct()
                .ToArray();
        }

        var (jogos, totalRegistros) = await _repositorio.Jogo.ListarAsync(
            nome,
            idPlataforma,
            idsJogos,
            limite,
            deslocamento,
            incluirInativos && _usuarioAtual.EhAdministrador);

        var detalhes = await MontarDetalhesAsync(jogos);
        return (detalhes, totalRegistros);
    }

    public async Task<JogoDetalheServiceModel> BuscarPorIdAsync(int id)
    {
        var jogo = await _repositorio.Jogo.BuscarPorIdAsync(id);
        if (jogo is null || (!jogo.Ativo && !_usuarioAtual.EhAdministrador))
        {
            throw new BusinessRuleException(BusinessErrors.JOGO_NAO_ENCONTRADO);
        }

        var detalhes = await MontarDetalhesAsync(new[] { jogo });
        return detalhes[0];
    }

    public async Task<Jogo> InserirAsync(Jogo jogo, IReadOnlyCollection<int> idsGeneros)
    {
        jogo.Nome = jogo.Nome.Trim();
        jogo.Ativo = true;
        jogo.DataCadastro = DateTime.UtcNow;
        await ValidarReferenciasAsync(jogo, idsGeneros);

        var transactionOptions = new TransactionOptions
        {
            IsolationLevel = IsolationLevel.ReadCommitted,
            Timeout = TransactionManager.DefaultTimeout,
        };

        using (var transactionScope = new TransactionScope(
                   TransactionScopeOption.Required,
                   transactionOptions,
                   TransactionScopeAsyncFlowOption.Enabled))
        {
            jogo.Id = await _repositorio.Jogo.InserirAsync(jogo);
            await _repositorio.JogoGenero.InserirAsync(jogo.Id, idsGeneros);
            transactionScope.Complete();
        }

        return jogo;
    }

    public async Task AlterarAsync(Jogo jogo, IReadOnlyCollection<int> idsGeneros)
    {
        var jogoExistente = await _repositorio.Jogo.BuscarPorIdAsync(jogo.Id);
        if (jogoExistente is null)
        {
            throw new BusinessRuleException(BusinessErrors.JOGO_NAO_ENCONTRADO);
        }

        jogo.DataCadastro = jogoExistente.DataCadastro;
        await ValidarReferenciasAsync(jogo, idsGeneros);

        var transactionOptions = new TransactionOptions
        {
            IsolationLevel = IsolationLevel.ReadCommitted,
            Timeout = TransactionManager.DefaultTimeout,
        };

        using (var transactionScope = new TransactionScope(
                   TransactionScopeOption.Required,
                   transactionOptions,
                   TransactionScopeAsyncFlowOption.Enabled))
        {
            await _repositorio.Jogo.AlterarAsync(jogo);
            await _repositorio.JogoGenero.RemoverPorJogoAsync(jogo.Id);
            await _repositorio.JogoGenero.InserirAsync(jogo.Id, idsGeneros);
            transactionScope.Complete();
        }
    }

    public async Task DesativarAsync(int id)
    {
        if (await _repositorio.Jogo.BuscarPorIdAsync(id) is null)
        {
            throw new BusinessRuleException(BusinessErrors.JOGO_NAO_ENCONTRADO);
        }

        await _repositorio.Jogo.DesativarAsync(id);
    }

    private async Task<IReadOnlyList<JogoDetalheServiceModel>> MontarDetalhesAsync(
        IReadOnlyList<Jogo> jogos)
    {
        if (jogos.Count == 0)
        {
            return Array.Empty<JogoDetalheServiceModel>();
        }

        var plataformas = await _repositorio.Plataforma.ListarAsync();
        var condicoes = await _repositorio.CondicaoJogo.ListarAsync();
        var generos = await _repositorio.Genero.ListarAsync();
        var idsJogos = jogos.Select(jogo => jogo.Id).Distinct().ToArray();
        var vinculos = await _repositorio.JogoGenero.ListarPorJogosAsync(idsJogos);

        var plataformasPorId = plataformas.ToDictionary(plataforma => plataforma.Id);
        var condicoesPorId = condicoes.ToDictionary(condicao => condicao.Id);
        var generosPorId = generos.ToDictionary(genero => genero.Id);
        var generosPorJogo = vinculos
            .GroupBy(vinculo => vinculo.IdJogo)
            .ToDictionary(
                grupo => grupo.Key,
                grupo => (IReadOnlyList<Genero>)grupo
                    .Select(vinculo => generosPorId[vinculo.IdGenero])
                    .ToList());

        return jogos
            .Select(jogo => new JogoDetalheServiceModel
            {
                Jogo = jogo,
                NomePlataforma = plataformasPorId[jogo.IdPlataforma].Nome,
                DescricaoCondicao = condicoesPorId[jogo.IdCondicaoJogo].Descricao,
                Generos = generosPorJogo.TryGetValue(jogo.Id, out var generosDoJogo)
                    ? generosDoJogo
                    : Array.Empty<Genero>(),
            })
            .ToList();
    }

    private async Task ValidarReferenciasAsync(Jogo jogo, IReadOnlyCollection<int> idsGeneros)
    {
        if (await _repositorio.Plataforma.BuscarPorIdAsync(jogo.IdPlataforma) is null)
        {
            throw new BusinessRuleException(BusinessErrors.PLATAFORMA_NAO_ENCONTRADA);
        }

        var condicoes = await _repositorio.CondicaoJogo.ListarAsync();
        if (!condicoes.Any(condicao => condicao.Id == jogo.IdCondicaoJogo))
        {
            throw new BusinessRuleException(BusinessErrors.CONDICAO_NAO_ENCONTRADA);
        }

        var generos = await _repositorio.Genero.ListarAsync();
        var idsExistentes = generos.Select(genero => genero.Id).ToHashSet();
        if (idsGeneros.Any(idGenero => !idsExistentes.Contains(idGenero)))
        {
            throw new BusinessRuleException(BusinessErrors.GENERO_NAO_ENCONTRADO);
        }
    }
}
