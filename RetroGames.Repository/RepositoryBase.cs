using MySqlConnector;

namespace RetroGames.Repository;

public abstract class RepositoryBase
{
    private readonly RepositoryConfig _repositoryConfig;

    protected RepositoryBase(RepositoryConfig repositoryConfig)
    {
        _repositoryConfig = repositoryConfig;
    }

    protected async Task<MySqlConnection> AbrirConexaoAsync()
    {
        var conexao = new MySqlConnection(_repositoryConfig.ConnectionString);
        var aberta = false;

        try
        {
            await conexao.OpenAsync();
            aberta = true;
            return conexao;
        }
        finally
        {
            if (!aberta)
            {
                await conexao.DisposeAsync();
            }
        }
    }

    protected MySqlCommand CriarComando(MySqlConnection conexao, string sql)
    {
        return new MySqlCommand(sql, conexao);
    }

    protected void AdicionarParametro(MySqlCommand comando, string nome, object? valor)
    {
        comando.Parameters.AddWithValue(nome, valor ?? DBNull.Value);
    }

    protected async Task<int> ExecutarGravacaoAsync(MySqlCommand comando)
    {
        try
        {
            return await comando.ExecuteNonQueryAsync();
        }
        catch (MySqlException excecao) when (excecao.Number == 1062)
        {
            throw new RegistroDuplicadoException(
                "Já existe um registro com os valores informados.",
                excecao);
        }
    }
}
