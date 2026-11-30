using MySqlConnector;
using RetroGames.Model.Model;

namespace RetroGames.Repository;

public class JogoRepository : RepositoryBase, IJogoRepository
{
    public JogoRepository(RepositoryConfig repositoryConfig)
        : base(repositoryConfig)
    {
    }

    public async Task<(IReadOnlyList<Jogo> Jogos, long TotalRegistros)> ListarAsync(
        string? nome,
        int? idPlataforma,
        IReadOnlyCollection<int>? ids,
        int limite,
        int deslocamento,
        bool incluirInativos = false)
    {
        var where = MontarWhere(nome, idPlataforma, ids, incluirInativos);
        const string sqlTotalPrefixo = "SELECT COUNT(*) FROM tb_jogo ";
        const string sqlListaPrefixo = """
            SELECT co_seq_jogo, no_jogo, ds_jogo, nu_ano_lancamento, vl_preco,
                   qt_estoque, st_ativo, dt_cadastro, co_plataforma, co_condicao_jogo
            FROM tb_jogo
            """;

        await using var conexao = await AbrirConexaoAsync();

        long totalRegistros;
        await using (var comandoTotal = CriarComando(conexao, sqlTotalPrefixo + where))
        {
            AdicionarParametrosDeFiltro(comandoTotal, nome, idPlataforma, ids);
            var resultado = await comandoTotal.ExecuteScalarAsync();
            totalRegistros = Convert.ToInt64(resultado);
        }

        var sqlLista = $"""
            {sqlListaPrefixo}
            {where}
            ORDER BY no_jogo, co_seq_jogo
            LIMIT @limite OFFSET @deslocamento;
            """;

        await using var comandoLista = CriarComando(conexao, sqlLista);
        AdicionarParametrosDeFiltro(comandoLista, nome, idPlataforma, ids);
        AdicionarParametro(comandoLista, "@limite", limite);
        AdicionarParametro(comandoLista, "@deslocamento", deslocamento);
        await using var leitor = await comandoLista.ExecuteReaderAsync();

        var jogos = new List<Jogo>();
        while (await leitor.ReadAsync())
        {
            jogos.Add(MapearJogo(leitor));
        }

        return (jogos, totalRegistros);
    }

    public async Task<Jogo?> BuscarPorIdAsync(int id)
    {
        const string sql = """
            SELECT co_seq_jogo, no_jogo, ds_jogo, nu_ano_lancamento, vl_preco,
                   qt_estoque, st_ativo, dt_cadastro, co_plataforma, co_condicao_jogo
            FROM tb_jogo
            WHERE co_seq_jogo = @id;
            """;

        await using var conexao = await AbrirConexaoAsync();
        await using var comando = CriarComando(conexao, sql);
        AdicionarParametro(comando, "@id", id);
        await using var leitor = await comando.ExecuteReaderAsync();

        return await leitor.ReadAsync() ? MapearJogo(leitor) : null;
    }

    public async Task<int> InserirAsync(Jogo jogo)
    {
        const string sql = """
            INSERT INTO tb_jogo (
                no_jogo, ds_jogo, nu_ano_lancamento, vl_preco, qt_estoque,
                st_ativo, dt_cadastro, co_plataforma, co_condicao_jogo
            )
            VALUES (
                @nome, @descricao, @anoLancamento, @preco, @estoque,
                @ativo, @dataCadastro, @idPlataforma, @idCondicaoJogo
            );
            """;

        await using var conexao = await AbrirConexaoAsync();
        await using var comando = CriarComando(conexao, sql);
        AdicionarParametros(comando, jogo);
        await ExecutarGravacaoAsync(comando);

        return checked((int)comando.LastInsertedId);
    }

    public async Task AlterarAsync(Jogo jogo)
    {
        const string sql = """
            UPDATE tb_jogo
            SET no_jogo = @nome,
                ds_jogo = @descricao,
                nu_ano_lancamento = @anoLancamento,
                vl_preco = @preco,
                qt_estoque = @estoque,
                st_ativo = @ativo,
                dt_cadastro = @dataCadastro,
                co_plataforma = @idPlataforma,
                co_condicao_jogo = @idCondicaoJogo
            WHERE co_seq_jogo = @id;
            """;

        await using var conexao = await AbrirConexaoAsync();
        await using var comando = CriarComando(conexao, sql);
        AdicionarParametros(comando, jogo);
        AdicionarParametro(comando, "@id", jogo.Id);
        await ExecutarGravacaoAsync(comando);
    }

    public async Task DesativarAsync(int id)
    {
        const string sql = """
            UPDATE tb_jogo
            SET st_ativo = FALSE
            WHERE co_seq_jogo = @id;
            """;

        await using var conexao = await AbrirConexaoAsync();
        await using var comando = CriarComando(conexao, sql);
        AdicionarParametro(comando, "@id", id);
        await ExecutarGravacaoAsync(comando);
    }

    private static Jogo MapearJogo(MySqlDataReader leitor)
    {
        return new Jogo
        {
            Id = leitor.GetInt32("co_seq_jogo"),
            Nome = leitor.GetString("no_jogo"),
            Descricao = leitor.IsDBNull(leitor.GetOrdinal("ds_jogo"))
                ? null
                : leitor.GetString("ds_jogo"),
            AnoLancamento = leitor.GetInt32("nu_ano_lancamento"),
            Preco = leitor.GetDecimal("vl_preco"),
            Estoque = leitor.GetInt32("qt_estoque"),
            Ativo = leitor.GetBoolean("st_ativo"),
            DataCadastro = leitor.GetDateTime("dt_cadastro"),
            IdPlataforma = leitor.GetInt32("co_plataforma"),
            IdCondicaoJogo = leitor.GetInt32("co_condicao_jogo"),
        };
    }

    private static string MontarWhere(
        string? nome,
        int? idPlataforma,
        IReadOnlyCollection<int>? ids,
        bool incluirInativos)
    {
        var filtros = new List<string>();

        if (!string.IsNullOrWhiteSpace(nome))
        {
            filtros.Add("no_jogo LIKE @nome");
        }

        if (idPlataforma.HasValue)
        {
            filtros.Add("co_plataforma = @idPlataforma");
        }

        if (ids is not null)
        {
            if (ids.Count == 0)
            {
                filtros.Add("1 = 0");
            }
            else
            {
                var parametrosIds = Enumerable.Range(0, ids.Count)
                    .Select(indice => $"@id{indice}");
                filtros.Add($"co_seq_jogo IN ({string.Join(", ", parametrosIds)})");
            }
        }

        if (!incluirInativos)
        {
            filtros.Add("st_ativo = TRUE");
        }

        return filtros.Count == 0
            ? string.Empty
            : $"WHERE {string.Join(" AND ", filtros)}";
    }

    private void AdicionarParametrosDeFiltro(
        MySqlCommand comando,
        string? nome,
        int? idPlataforma,
        IReadOnlyCollection<int>? ids)
    {
        if (!string.IsNullOrWhiteSpace(nome))
        {
            AdicionarParametro(comando, "@nome", $"%{nome.Trim()}%");
        }

        if (idPlataforma.HasValue)
        {
            AdicionarParametro(comando, "@idPlataforma", idPlataforma.Value);
        }

        if (ids is not null)
        {
            var indice = 0;
            foreach (var id in ids)
            {
                AdicionarParametro(comando, $"@id{indice}", id);
                indice++;
            }
        }
    }

    private void AdicionarParametros(MySqlCommand comando, Jogo jogo)
    {
        AdicionarParametro(comando, "@nome", jogo.Nome);
        AdicionarParametro(comando, "@descricao", jogo.Descricao);
        AdicionarParametro(comando, "@anoLancamento", jogo.AnoLancamento);
        AdicionarParametro(comando, "@preco", jogo.Preco);
        AdicionarParametro(comando, "@estoque", jogo.Estoque);
        AdicionarParametro(comando, "@ativo", jogo.Ativo);
        AdicionarParametro(comando, "@dataCadastro", jogo.DataCadastro);
        AdicionarParametro(comando, "@idPlataforma", jogo.IdPlataforma);
        AdicionarParametro(comando, "@idCondicaoJogo", jogo.IdCondicaoJogo);
    }
}
