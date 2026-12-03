export function obterMensagemErro(erro) {
  if (erro?.response) {
    const mensagem = erro.response.data?.errorMessage

    if (typeof mensagem === 'string' && mensagem.trim()) {
      return mensagem
    }

    return 'O servidor não conseguiu concluir a solicitação.'
  }

  if (erro?.request) {
    return 'Não foi possível conectar ao servidor.'
  }

  return 'Ocorreu um erro inesperado.'
}

export function obterErrosDeCampo(erro) {
  const erros = erro?.response?.data?.data

  if (!erros || typeof erros !== 'object' || Array.isArray(erros)) {
    return {}
  }

  return erros
}
