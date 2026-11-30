using FluentValidation;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi.Validators.Jogo;

public class AlterarJogoRequestValidator : AbstractValidator<AlterarJogoRequestApiModel>
{
    public AlterarJogoRequestValidator()
    {
        RuleFor(x => x.Nome)
            .NotEmpty().WithMessage("Informe o nome.")
            .MaximumLength(150).WithMessage("O nome deve ter no máximo 150 caracteres.");

        RuleFor(x => x.Descricao)
            .MaximumLength(1000).WithMessage("A descrição deve ter no máximo 1000 caracteres.");

        RuleFor(x => x.AnoLancamento)
            .InclusiveBetween(1970, 2100).WithMessage("Ano de lançamento inválido.");

        RuleFor(x => x.Preco)
            .GreaterThan(0).WithMessage("O preço deve ser maior que zero.")
            .Must(preco => decimal.Round(preco, 2) == preco)
            .WithMessage("O preço deve ter no máximo duas casas decimais.");

        RuleFor(x => x.Estoque)
            .GreaterThanOrEqualTo(0).WithMessage("O estoque não pode ser negativo.");

        RuleFor(x => x.IdPlataforma)
            .GreaterThan(0).WithMessage("Informe a plataforma.");

        RuleFor(x => x.IdCondicaoJogo)
            .GreaterThan(0).WithMessage("Informe a condição do jogo.");

        RuleFor(x => x.IdsGeneros)
            .Cascade(CascadeMode.Stop)
            .NotEmpty().WithMessage("Informe ao menos um gênero.")
            .Must(ids => ids.All(id => id > 0))
            .WithMessage("Os gêneros devem ser maiores que zero.")
            .Must(ids => ids.Distinct().Count() == ids.Count)
            .WithMessage("Não informe gêneros repetidos.");
    }
}
