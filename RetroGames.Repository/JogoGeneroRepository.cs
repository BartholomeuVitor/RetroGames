using MySqlConnector;
using RetroGames.Model.Model;

namespace RetroGames.Repository;

public class JogoGeneroRepository : RepositoryBase, IJogoGeneroRepository
{
    public JogoGeneroRepository(RepositoryConfig repositoryConfig)
        : base(repositoryConfig)
    {
    }

    public async Task<IReadOnlyList<JogoGenero>> ListarAsync()
    {
        const string sql = """
            SELECT co_jogo, co_genero
            FROM tb_jogo_genero
            ORDER BY co_jogo, co_genero;
            """;

        await using var conexao = await AbrirConexaoAsync();
        await using var comando = CriarComando(conexao, sql);
        await using var leitor = await comando.ExecuteReaderAsync();

        var vinculos = new List<JogoGenero>();
        while (await leitor.ReadAsync())
        {
            vinculos.Add(MapearJogoGenero(leitor));
        }

        return vinculos;
    }

    public async Task<IReadOnlyList<JogoGenero>> ListarPorJogosAsync(
        IReadOnlyCollection<int> idsJogos)
    {
        if (idsJogos.Count == 0)
        {
            return Array.Empty<JogoGenero>();
        }

        var parametrosIds = Enumerable.Range(0, idsJogos.Count)
            .Select(indice => $"@idJogo{indice}");
        var sql = $"""
            SELECT co_jogo, co_genero
            FROM tb_jogo_genero
            WHERE co_jogo IN ({string.Join(", ", parametrosIds)})
            ORDER BY co_jogo, co_genero;
            """;

        await using var conexao = await AbrirConexaoAsync();
        await using var comando = CriarComando(conexao, sql);
        var indice = 0;
        foreach (var idJogo in idsJogos)
        {
            AdicionarParametro(comando, $"@idJogo{indice}", idJogo);
            indice++;
        }

        await using var leitor = await comando.ExecuteReaderAsync();
        var vinculos = new List<JogoGenero>();
        while (await leitor.ReadAsync())
        {
            vinculos.Add(MapearJogoGenero(leitor));
        }

        return vinculos;
    }

    public async Task InserirAsync(int idJogo, IReadOnlyCollection<int> idsGeneros)
    {
        if (idsGeneros.Count == 0)
        {
            return;
        }

        var valores = new List<string>();
        var indice = 0;
        foreach (var idGenero in idsGeneros)
        {
            valores.Add($"(@idJogo{indice}, @idGenero{indice})");
            indice++;
        }

        var sql = $"""
            INSERT INTO tb_jogo_genero (co_jogo, co_genero)
            VALUES {string.Join(", ", valores)};
            """;

        await using var conexao = await AbrirConexaoAsync();
        await using var comando = CriarComando(conexao, sql);
        indice = 0;
        foreach (var idGenero in idsGeneros)
        {
            AdicionarParametro(comando, $"@idJogo{indice}", idJogo);
            AdicionarParametro(comando, $"@idGenero{indice}", idGenero);
            indice++;
        }

        await ExecutarGravacaoAsync(comando);
    }

    public async Task RemoverPorJogoAsync(int idJogo)
    {
        const string sql = """
            DELETE FROM tb_jogo_genero
            WHERE co_jogo = @idJogo;
            """;

        await using var conexao = await AbrirConexaoAsync();
        await using var comando = CriarComando(conexao, sql);
        AdicionarParametro(comando, "@idJogo", idJogo);
        await ExecutarGravacaoAsync(comando);
    }

    private static JogoGenero MapearJogoGenero(MySqlDataReader leitor)
    {
        return new JogoGenero
        {
            IdJogo = leitor.GetInt32("co_jogo"),
            IdGenero = leitor.GetInt32("co_genero"),
        };
    }
}
