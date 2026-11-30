using RetroGames.Model.Model;

namespace RetroGames.Services;

public interface IJogoService
{
    Task<(IReadOnlyList<JogoDetalheServiceModel> Jogos, long TotalRegistros)> ListarAsync(
        string? nome,
        int? idPlataforma,
        int? idGenero,
        bool incluirInativos,
        int limite,
        int deslocamento);

    Task<JogoDetalheServiceModel> BuscarPorIdAsync(int id);

    Task<Jogo> InserirAsync(Jogo jogo, IReadOnlyCollection<int> idsGeneros);

    Task AlterarAsync(Jogo jogo, IReadOnlyCollection<int> idsGeneros);

    Task DesativarAsync(int id);
}
