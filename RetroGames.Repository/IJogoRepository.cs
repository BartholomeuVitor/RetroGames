using RetroGames.Model.Model;

namespace RetroGames.Repository;

public interface IJogoRepository
{
    Task<(IReadOnlyList<Jogo> Jogos, long TotalRegistros)> ListarAsync(
        string? nome,
        int? idPlataforma,
        IReadOnlyCollection<int>? ids,
        int limite,
        int deslocamento,
        bool incluirInativos = false);

    Task<Jogo?> BuscarPorIdAsync(int id);

    Task<int> InserirAsync(Jogo jogo);

    Task AlterarAsync(Jogo jogo);

    Task DesativarAsync(int id);
}
