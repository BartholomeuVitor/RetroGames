using Moq;
using RetroGames.Model.Model;
using RetroGames.Repository;
using RetroGames.Services;

namespace RetroGames.WebApi.UnitTests;

public class CondicaoJogoServiceTests
{
    [Fact]
    public async Task ListarAsync_CondicoesExistentes_RetornaListaDoRepositorio()
    {
        // Arrange
        var condicoes = (IReadOnlyList<CondicaoJogo>)new List<CondicaoJogo>
        {
            new() { Id = 1, Descricao = "Novo" },
            new() { Id = 2, Descricao = "Usado" },
        };
        var repositorioSet = new Mock<IRepositorySet>();
        var repositorioCondicao = new Mock<ICondicaoJogoRepository>();
        repositorioSet
            .SetupGet(repositorio => repositorio.CondicaoJogo)
            .Returns(repositorioCondicao.Object);
        repositorioCondicao
            .Setup(repositorio => repositorio.ListarAsync())
            .ReturnsAsync(condicoes);
        var servico = new CondicaoJogoService(repositorioSet.Object);

        // Act
        var resultado = await servico.ListarAsync();

        // Assert
        Assert.Same(condicoes, resultado);
        repositorioCondicao.Verify(
            repositorio => repositorio.ListarAsync(),
            Times.Once);
    }
}
