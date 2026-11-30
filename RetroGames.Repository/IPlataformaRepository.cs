using RetroGames.Model.Model;

namespace RetroGames.Repository;

public interface IPlataformaRepository
{
    Task<IReadOnlyList<Plataforma>> ListarAsync();

    Task<Plataforma?> BuscarPorIdAsync(int id);

    Task<bool> ExisteComNomeAsync(string nome, int? idIgnorado = null);

    Task<bool> PossuiJogosAsync(int idPlataforma);

    Task<int> InserirAsync(Plataforma plataforma);

    Task AlterarAsync(Plataforma plataforma);

    Task ExcluirAsync(int id);
}
