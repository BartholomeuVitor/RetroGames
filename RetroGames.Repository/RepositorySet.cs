namespace RetroGames.Repository;

public class RepositorySet : IRepositorySet
{
    public RepositorySet(RepositoryConfig repositoryConfig)
    {
        Plataforma = new PlataformaRepository(repositoryConfig);
        Jogo = new JogoRepository(repositoryConfig);
        JogoGenero = new JogoGeneroRepository(repositoryConfig);
        Genero = new GeneroRepository(repositoryConfig);
        CondicaoJogo = new CondicaoJogoRepository(repositoryConfig);
        Usuario = new UsuarioRepository(repositoryConfig);
    }

    public IPlataformaRepository Plataforma { get; }

    public IJogoRepository Jogo { get; }

    public IJogoGeneroRepository JogoGenero { get; }

    public IGeneroRepository Genero { get; }

    public ICondicaoJogoRepository CondicaoJogo { get; }

    public IUsuarioRepository Usuario { get; }
}
