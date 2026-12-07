using Moq;
using RetroGames.Model.Model;
using RetroGames.Repository;
using RetroGames.Services;

namespace RetroGames.WebApi.UnitTests;

public class PlataformaServiceTests
{
    private readonly Mock<IRepositorySet> _repositorioSet = new();
    private readonly Mock<IPlataformaRepository> _repositorioPlataforma = new();
    private readonly PlataformaService _servico;

    public PlataformaServiceTests()
    {
        _repositorioSet
            .SetupGet(repositorio => repositorio.Plataforma)
            .Returns(_repositorioPlataforma.Object);

        _servico = new PlataformaService(_repositorioSet.Object);
    }

    [Fact]
    public async Task InserirAsync_PlataformaValida_IncluiETrimaNome()
    {
        // Arrange
        var plataforma = new Plataforma { Nome = "  Mega Drive  " };
        _repositorioPlataforma
            .Setup(repositorio => repositorio.ExisteComNomeAsync("Mega Drive", null))
            .ReturnsAsync(false);
        _repositorioPlataforma
            .Setup(repositorio => repositorio.InserirAsync(plataforma))
            .ReturnsAsync(12);

        // Act
        var resultado = await _servico.InserirAsync(plataforma);

        // Assert
        Assert.Same(plataforma, resultado);
        Assert.Equal(12, resultado.Id);
        Assert.Equal("Mega Drive", resultado.Nome);
        _repositorioPlataforma.Verify(
            repositorio => repositorio.InserirAsync(plataforma),
            Times.Once);
    }

    [Fact]
    public async Task InserirAsync_NomeExistente_LancaConflitoSemGravar()
    {
        // Arrange
        var plataforma = new Plataforma { Nome = "Mega Drive" };
        _repositorioPlataforma
            .Setup(repositorio => repositorio.ExisteComNomeAsync("Mega Drive", null))
            .ReturnsAsync(true);

        // Act
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => _servico.InserirAsync(plataforma));

        // Assert
        Assert.Equal(BusinessErrors.PLATAFORMA_NOME_DUPLICADO.Code, erro.Erro.Code);
        _repositorioPlataforma.Verify(
            repositorio => repositorio.InserirAsync(It.IsAny<Plataforma>()),
            Times.Never);
    }

    [Fact]
    public async Task InserirAsync_RepositorioLancaRegistroDuplicado_TraduzParaConflito()
    {
        // Arrange
        var plataforma = new Plataforma { Nome = "Mega Drive" };
        _repositorioPlataforma
            .Setup(repositorio => repositorio.ExisteComNomeAsync("Mega Drive", null))
            .ReturnsAsync(false);
        _repositorioPlataforma
            .Setup(repositorio => repositorio.InserirAsync(plataforma))
            .ThrowsAsync(new RegistroDuplicadoException("Nome duplicado."));

        // Act
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => _servico.InserirAsync(plataforma));

        // Assert
        Assert.Equal(BusinessErrors.PLATAFORMA_NOME_DUPLICADO.Code, erro.Erro.Code);
        _repositorioPlataforma.Verify(
            repositorio => repositorio.InserirAsync(plataforma),
            Times.Once);
    }

    [Fact]
    public async Task AlterarAsync_MantemProprioNome_AlteraComIdIgnorado()
    {
        // Arrange
        var plataforma = new Plataforma { Id = 12, Nome = "Mega Drive" };
        _repositorioPlataforma
            .Setup(repositorio => repositorio.BuscarPorIdAsync(12))
            .ReturnsAsync(new Plataforma { Id = 12, Nome = "Mega Drive" });
        _repositorioPlataforma
            .Setup(repositorio => repositorio.ExisteComNomeAsync("Mega Drive", 12))
            .ReturnsAsync(false);
        _repositorioPlataforma
            .Setup(repositorio => repositorio.AlterarAsync(plataforma))
            .Returns(Task.CompletedTask);

        // Act
        await _servico.AlterarAsync(plataforma);

        // Assert
        _repositorioPlataforma.Verify(
            repositorio => repositorio.ExisteComNomeAsync("Mega Drive", 12),
            Times.Once);
        _repositorioPlataforma.Verify(
            repositorio => repositorio.AlterarAsync(plataforma),
            Times.Once);
    }

    [Fact]
    public async Task AlterarAsync_NomeDeOutraPlataforma_LancaConflitoSemAlterar()
    {
        // Arrange
        var plataforma = new Plataforma { Id = 12, Nome = "Mega Drive" };
        _repositorioPlataforma
            .Setup(repositorio => repositorio.BuscarPorIdAsync(12))
            .ReturnsAsync(new Plataforma { Id = 12, Nome = "Sega Genesis" });
        _repositorioPlataforma
            .Setup(repositorio => repositorio.ExisteComNomeAsync("Mega Drive", 12))
            .ReturnsAsync(true);

        // Act
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => _servico.AlterarAsync(plataforma));

        // Assert
        Assert.Equal(BusinessErrors.PLATAFORMA_NOME_DUPLICADO.Code, erro.Erro.Code);
        _repositorioPlataforma.Verify(
            repositorio => repositorio.AlterarAsync(It.IsAny<Plataforma>()),
            Times.Never);
    }

    [Fact]
    public async Task AlterarAsync_RepositorioLancaRegistroDuplicado_TraduzParaConflito()
    {
        // Arrange
        var plataforma = new Plataforma { Id = 12, Nome = "Mega Drive" };
        _repositorioPlataforma
            .Setup(repositorio => repositorio.BuscarPorIdAsync(12))
            .ReturnsAsync(new Plataforma { Id = 12, Nome = "Sega Genesis" });
        _repositorioPlataforma
            .Setup(repositorio => repositorio.ExisteComNomeAsync("Mega Drive", 12))
            .ReturnsAsync(false);
        _repositorioPlataforma
            .Setup(repositorio => repositorio.AlterarAsync(plataforma))
            .ThrowsAsync(new RegistroDuplicadoException("Nome duplicado."));

        // Act
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => _servico.AlterarAsync(plataforma));

        // Assert
        Assert.Equal(BusinessErrors.PLATAFORMA_NOME_DUPLICADO.Code, erro.Erro.Code);
        _repositorioPlataforma.Verify(
            repositorio => repositorio.AlterarAsync(plataforma),
            Times.Once);
    }

    [Fact]
    public async Task ExcluirAsync_PlataformaComJogos_LancaConflitoSemExcluir()
    {
        // Arrange
        _repositorioPlataforma
            .Setup(repositorio => repositorio.BuscarPorIdAsync(12))
            .ReturnsAsync(new Plataforma { Id = 12, Nome = "Mega Drive" });
        _repositorioPlataforma
            .Setup(repositorio => repositorio.PossuiJogosAsync(12))
            .ReturnsAsync(true);

        // Act
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => _servico.ExcluirAsync(12));

        // Assert
        Assert.Equal(BusinessErrors.PLATAFORMA_POSSUI_JOGOS.Code, erro.Erro.Code);
        _repositorioPlataforma.Verify(
            repositorio => repositorio.ExcluirAsync(It.IsAny<int>()),
            Times.Never);
    }

    [Fact]
    public async Task BuscarPorIdAsync_IdInexistente_LancaNaoEncontrada()
    {
        // Arrange
        _repositorioPlataforma
            .Setup(repositorio => repositorio.BuscarPorIdAsync(99))
            .ReturnsAsync((Plataforma?)null);

        // Act
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(
            () => _servico.BuscarPorIdAsync(99));

        // Assert
        Assert.Equal(BusinessErrors.PLATAFORMA_NAO_ENCONTRADA.Code, erro.Erro.Code);
        _repositorioPlataforma.Verify(
            repositorio => repositorio.BuscarPorIdAsync(99),
            Times.Once);
    }
}
