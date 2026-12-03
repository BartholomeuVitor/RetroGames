export function Carregando({ mensagem = 'Carregando...' }) {
  return (
    <p className="alert alert-info" role="status">
      {mensagem}
    </p>
  )
}

export function MensagemErro({
  mensagem = 'Ocorreu um erro.',
  aoTentarNovamente,
}) {
  return (
    <div className="alert alert-danger" role="alert">
      <span>{mensagem}</span>
      <button
        className="btn btn-outline-danger ms-2"
        onClick={aoTentarNovamente}
        type="button"
      >
        Tentar novamente
      </button>
    </div>
  )
}

export function EstadoVazio({
  mensagem = 'Nenhum resultado encontrado.',
}) {
  return (
    <p className="alert alert-secondary" role="status">
      {mensagem}
    </p>
  )
}
