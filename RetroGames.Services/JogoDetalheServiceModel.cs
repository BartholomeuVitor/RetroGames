using RetroGames.Model.Model;

namespace RetroGames.Services;

public class JogoDetalheServiceModel
{
    public Jogo Jogo { get; set; } = new();

    public string NomePlataforma { get; set; } = string.Empty;

    public string DescricaoCondicao { get; set; } = string.Empty;

    public IReadOnlyList<Genero> Generos { get; set; } = Array.Empty<Genero>();
}
