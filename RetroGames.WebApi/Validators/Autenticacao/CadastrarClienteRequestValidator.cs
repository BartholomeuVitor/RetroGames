using FluentValidation;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi.Validators.Autenticacao;

public class CadastrarClienteRequestValidator
    : AbstractValidator<CadastrarClienteRequestApiModel>
{
    public CadastrarClienteRequestValidator()
    {
        RuleFor(requisicao => requisicao.Nome)
            .NotEmpty().WithMessage("Informe o nome.")
            .MaximumLength(120)
            .WithMessage("O nome deve ter no máximo 120 caracteres.");

        RuleFor(requisicao => requisicao.Email)
            .NotEmpty().WithMessage("Informe o e-mail.")
            .EmailAddress().WithMessage("Informe um e-mail válido.")
            .MaximumLength(254)
            .WithMessage("O e-mail deve ter no máximo 254 caracteres.");

        RuleFor(requisicao => requisicao.Senha)
            .NotEmpty().WithMessage("Informe a senha.");
    }
}
