namespace RetroGames.WebApi.ApiModels;

public class PaginaResponseApiModel<T>
{
    public IReadOnlyList<T> Itens { get; set; } = Array.Empty<T>();

    public int Pagina { get; set; }

    public int TamanhoPagina { get; set; }

    public long TotalItens { get; set; }

    public int TotalPaginas { get; set; }
}
