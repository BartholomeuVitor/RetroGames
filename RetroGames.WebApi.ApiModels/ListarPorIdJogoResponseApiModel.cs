namespace RetroGames.WebApi.ApiModels;

public class ListarPorIdJogoResponseApiModel : ListarJogoResponseApiModel
{
    public string? Descricao { get; set; }

    public int IdPlataforma { get; set; }

    public int IdCondicaoJogo { get; set; }

    public IReadOnlyList<ListarGeneroResponseApiModel> Generos { get; set; } =
        Array.Empty<ListarGeneroResponseApiModel>();
}
