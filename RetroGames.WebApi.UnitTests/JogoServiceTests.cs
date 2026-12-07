using Moq;
using RetroGames.Model.Model;
using RetroGames.Repository;
using RetroGames.Services;

namespace RetroGames.WebApi.UnitTests;

public class JogoServiceTests
{
    private readonly Mock<IRepositorySet> _repositorioSet = new();
    private readonly Mock<IJogoRepository> _repositorioJogo = new();
    private readonly Mock<IJogoGeneroRepository> _repositorioJogoGenero = new();
    private readonly Mock<IPlataformaRepository> _repositorioPlataforma = new();
    private readonly Mock<ICondicaoJogoRepository> _repositorioCondicaoJogo = new();
    private readonly Mock<IGeneroRepository> _repositorioGenero = new();
    private readonly Mock<IUsuarioAtualService> _usuarioAtual = new();
    private readonly JogoService _servico;

    public JogoServiceTests()
    {
        _repositorioSet
            .SetupGet(repositorio => repositorio.Jogo)
            .Returns(_repositorioJogo.Object);
        _repositorioSet
            .SetupGet(repositorio => repositorio.JogoGenero)
            .Returns(_repositorioJogoGenero.Object);
        _repositorioSet
            .SetupGet(repositorio => repositorio.Plataforma)
            .Returns(_repositorioPlataforma.Object);
        _repositorioSet
            .SetupGet(repositorio => repositorio.CondicaoJogo)
            .Returns(_repositorioCondicaoJogo.Object);
        _repositorioSet
            .SetupGet(repositorio => repositorio.Genero)
            .Returns(_repositorioGenero.Object);

        _servico = new JogoService(_repositorioSet.Object, _usuarioAtual.Object);
    }

    [Fact]
    public async Task InserirAsync_PlataformaInexistente_LancaErroSemGravar()
    {
        // Arrange
        var jogo = CriarJogo();
        _repositorioPlataforma
            .Setup(repositorio => repositorio.BuscarPorIdAsync(jogo.IdPlataforma))
            .ReturnsAsync((Plataforma?)null);

        // Act
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => _servico.InserirAsync(jogo, Array.Empty<int>()));

        // Assert
        Assert.Equal(BusinessErrors.PLATAFORMA_NAO_ENCONTRADA.Code, erro.Erro.Code);
        VerificarQueJogoNaoFoiGravado();
    }

    [Fact]
    public async Task InserirAsync_CondicaoInexistente_LancaErroSemGravar()
    {
        // Arrange
        var jogo = CriarJogo();
        ConfigurarPlataformaExistente(jogo.IdPlataforma);
        _repositorioCondicaoJogo
            .Setup(repositorio => repositorio.ListarAsync())
            .ReturnsAsync(new List<CondicaoJogo>());

        // Act
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => _servico.InserirAsync(jogo, Array.Empty<int>()));

        // Assert
        Assert.Equal(BusinessErrors.CONDICAO_NAO_ENCONTRADA.Code, erro.Erro.Code);
        VerificarQueJogoNaoFoiGravado();
    }

    [Fact]
    public async Task InserirAsync_GeneroInexistente_LancaErroSemGravar()
    {
        // Arrange
        var jogo = CriarJogo();
        ConfigurarPlataformaExistente(jogo.IdPlataforma);
        ConfigurarCondicaoExistente(jogo.IdCondicaoJogo);
        _repositorioGenero
            .Setup(repositorio => repositorio.ListarAsync())
            .ReturnsAsync(new List<Genero>());

        // Act
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => _servico.InserirAsync(jogo, new[] { 5 }));

        // Assert
        Assert.Equal(BusinessErrors.GENERO_NAO_ENCONTRADO.Code, erro.Erro.Code);
        VerificarQueJogoNaoFoiGravado();
    }

    [Fact]
    public async Task ListarAsync_FiltroPorGenero_PassaIdsDeJogosCorrespondentes()
    {
        // Arrange
        _repositorioJogoGenero
            .Setup(repositorio => repositorio.ListarAsync())
            .ReturnsAsync(new List<JogoGenero>
            {
                new() { IdJogo = 10, IdGenero = 5 },
                new() { IdJogo = 11, IdGenero = 8 },
                new() { IdJogo = 12, IdGenero = 5 },
            });
        _repositorioJogo
            .Setup(repositorio => repositorio.ListarAsync(
                null,
                null,
                It.Is<IReadOnlyCollection<int>>(ids =>
                    ids.SequenceEqual(new[] { 10, 12 })),
                20,
                0,
                false))
            .ReturnsAsync(((IReadOnlyList<Jogo>)Array.Empty<Jogo>(), 0L));

        // Act
        var resultado = await _servico.ListarAsync(
            null,
            null,
            5,
            false,
            20,
            0);

        // Assert
        Assert.Empty(resultado.Jogos);
        Assert.Equal(0, resultado.TotalRegistros);
        _repositorioJogoGenero.Verify(
            repositorio => repositorio.ListarAsync(),
            Times.Once);
        _repositorioJogo.Verify(
            repositorio => repositorio.ListarAsync(
                null,
                null,
                It.Is<IReadOnlyCollection<int>>(ids =>
                    ids.SequenceEqual(new[] { 10, 12 })),
                20,
                0,
                false),
            Times.Once);
    }

    [Fact]
    public async Task ListarAsync_SemFiltroDeGenero_NaoConsultaVinculos()
    {
        // Arrange
        _repositorioJogo
            .Setup(repositorio => repositorio.ListarAsync(
                null,
                null,
                null,
                20,
                0,
                false))
            .ReturnsAsync(((IReadOnlyList<Jogo>)Array.Empty<Jogo>(), 0L));

        // Act
        var resultado = await _servico.ListarAsync(
            null,
            null,
            null,
            false,
            20,
            0);

        // Assert
        Assert.Empty(resultado.Jogos);
        _repositorioJogoGenero.Verify(
            repositorio => repositorio.ListarAsync(),
            Times.Never);
        _repositorioJogo.Verify(
            repositorio => repositorio.ListarAsync(
                null,
                null,
                null,
                20,
                0,
                false),
            Times.Once);
    }

    [Fact]
    public async Task ListarAsync_JogoComReferencias_CompoeDetalhesComLinq()
    {
        // Arrange
        var jogo = CriarJogo();
        var jogos = (IReadOnlyList<Jogo>)new List<Jogo> { jogo };
        var plataforma = new Plataforma
        {
            Id = jogo.IdPlataforma,
            Nome = "Mega Drive",
        };
        var condicao = new CondicaoJogo
        {
            Id = jogo.IdCondicaoJogo,
            Descricao = "Usado",
        };
        var genero = new Genero { Id = 5, Nome = "Ação" };

        _repositorioJogo
            .Setup(repositorio => repositorio.ListarAsync(
                null,
                null,
                null,
                20,
                0,
                false))
            .ReturnsAsync((jogos, 1L));
        _repositorioPlataforma
            .Setup(repositorio => repositorio.ListarAsync())
            .ReturnsAsync(new List<Plataforma> { plataforma });
        _repositorioCondicaoJogo
            .Setup(repositorio => repositorio.ListarAsync())
            .ReturnsAsync(new List<CondicaoJogo> { condicao });
        _repositorioGenero
            .Setup(repositorio => repositorio.ListarAsync())
            .ReturnsAsync(new List<Genero> { genero });
        _repositorioJogoGenero
            .Setup(repositorio => repositorio.ListarPorJogosAsync(
                It.Is<IReadOnlyCollection<int>>(ids =>
                    ids.SequenceEqual(new[] { jogo.Id }))))
            .ReturnsAsync(new List<JogoGenero>
            {
                new() { IdJogo = jogo.Id, IdGenero = genero.Id },
            });

        // Act
        var resultado = await _servico.ListarAsync(
            null,
            null,
            null,
            false,
            20,
            0);

        // Assert
        var detalhe = Assert.Single(resultado.Jogos);
        Assert.Same(jogo, detalhe.Jogo);
        Assert.Equal("Mega Drive", detalhe.NomePlataforma);
        Assert.Equal("Usado", detalhe.DescricaoCondicao);
        Assert.Equal(genero, Assert.Single(detalhe.Generos));
        Assert.Equal(1, resultado.TotalRegistros);
        _repositorioJogoGenero.Verify(
            repositorio => repositorio.ListarPorJogosAsync(
                It.Is<IReadOnlyCollection<int>>(ids =>
                    ids.SequenceEqual(new[] { jogo.Id }))),
            Times.Once);
    }

    [Fact]
    public async Task BuscarPorIdAsync_JogoInexistente_LancaNaoEncontrado()
    {
        // Arrange
        _repositorioJogo
            .Setup(repositorio => repositorio.BuscarPorIdAsync(99))
            .ReturnsAsync((Jogo?)null);

        // Act
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => _servico.BuscarPorIdAsync(99));

        // Assert
        Assert.Equal(BusinessErrors.JOGO_NAO_ENCONTRADO.Code, erro.Erro.Code);
        _repositorioPlataforma.Verify(
            repositorio => repositorio.ListarAsync(),
            Times.Never);
    }

    [Fact]
    public async Task DesativarAsync_IdInexistente_LancaNaoEncontradoSemDesativar()
    {
        // Arrange
        _repositorioJogo
            .Setup(repositorio => repositorio.BuscarPorIdAsync(99))
            .ReturnsAsync((Jogo?)null);

        // Act
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => _servico.DesativarAsync(99));

        // Assert
        Assert.Equal(BusinessErrors.JOGO_NAO_ENCONTRADO.Code, erro.Erro.Code);
        _repositorioJogo.Verify(
            repositorio => repositorio.DesativarAsync(It.IsAny<int>()),
            Times.Never);
    }

    private void ConfigurarPlataformaExistente(int idPlataforma)
    {
        _repositorioPlataforma
            .Setup(repositorio => repositorio.BuscarPorIdAsync(idPlataforma))
            .ReturnsAsync(new Plataforma { Id = idPlataforma, Nome = "Mega Drive" });
    }

    private void ConfigurarCondicaoExistente(int idCondicao)
    {
        _repositorioCondicaoJogo
            .Setup(repositorio => repositorio.ListarAsync())
            .ReturnsAsync(new List<CondicaoJogo>
            {
                new() { Id = idCondicao, Descricao = "Usado" },
            });
    }

    private void VerificarQueJogoNaoFoiGravado()
    {
        _repositorioJogo.Verify(
            repositorio => repositorio.InserirAsync(It.IsAny<Jogo>()),
            Times.Never);
        _repositorioJogoGenero.Verify(
            repositorio => repositorio.InserirAsync(
                It.IsAny<int>(),
                It.IsAny<IReadOnlyCollection<int>>()),
            Times.Never);
    }

    private static Jogo CriarJogo()
    {
        return new Jogo
        {
            Nome = "Sonic",
            IdPlataforma = 3,
            IdCondicaoJogo = 2,
        };
    }
}
