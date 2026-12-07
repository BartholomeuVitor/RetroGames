using Moq;
using RetroGames.Model.Model;
using RetroGames.Repository;
using RetroGames.Services;

namespace RetroGames.WebApi.UnitTests;

public class GeneroServiceTests
{
    [Fact]
    public async Task ListarAsync_GenerosExistentes_RetornaListaDoRepositorio()
    {
        // Arrange
        var generos = (IReadOnlyList<Genero>)new List<Genero>
        {
            new() { Id = 1, Nome = "Ação" },
            new() { Id = 2, Nome = "Aventura" },
        };
        var repositorioSet = new Mock<IRepositorySet>();
        var repositorioGenero = new Mock<IGeneroRepository>();
        repositorioSet
            .SetupGet(repositorio => repositorio.Genero)
            .Returns(repositorioGenero.Object);
        repositorioGenero
            .Setup(repositorio => repositorio.ListarAsync())
            .ReturnsAsync(generos);
        var servico = new GeneroService(repositorioSet.Object);

        // Act
        var resultado = await servico.ListarAsync();

        // Assert
        Assert.Same(generos, resultado);
        repositorioGenero.Verify(
            repositorio => repositorio.ListarAsync(),
            Times.Once);
    }
}
