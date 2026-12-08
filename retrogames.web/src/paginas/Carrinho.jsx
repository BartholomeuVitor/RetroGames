import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { obterMensagemErro } from '../api/erros.js'
import { jogoApi } from '../api/servicos.js'
import { useCarrinho } from '../hooks/useCarrinho.js'
import { formatarPreco } from '../lib/formato.js'

function Carrinho() {
  const {
    itens,
    mensagemArmazenamento,
    dispensarMensagemArmazenamento,
    alterarQuantidade,
    removerJogo,
  } = useCarrinho()
  const [jogos, setJogos] = useState({})
  const [carregando, setCarregando] = useState(true)
  const [tentativa, setTentativa] = useState(0)
  const [errosQuantidade, setErrosQuantidade] = useState({})
  const idsCarrinho = itens.map((item) => item.id).join(',')

  useEffect(() => {
    let ativo = true
    const ids = idsCarrinho
      ? idsCarrinho.split(',').map((id) => Number(id))
      : []

    async function carregarJogos() {
      if (ids.length === 0) {
        setJogos({})
        setCarregando(false)
        return
      }

      setCarregando(true)
      const resultados = await Promise.all(
        ids.map(async (id) => {
          try {
            const jogo = await jogoApi.buscarPorId(id)
            return [id, { jogo }]
          } catch (erro) {
            return [id, { mensagemErro: obterMensagemErro(erro) }]
          }
        }),
      )

      if (ativo) {
        setJogos(Object.fromEntries(resultados))
        setCarregando(false)
      }
    }

    carregarJogos()

    return () => {
      ativo = false
    }
  }, [idsCarrinho, tentativa])

  function atualizarQuantidade(evento, item, jogo) {
    const quantidade = Number(evento.target.value)

    try {
      if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 10) {
        throw new Error('Informe uma quantidade entre 1 e 10.')
      }

      alterarQuantidade(item.id, quantidade, jogo.estoque, jogo.ativo)
      setErrosQuantidade((errosAtuais) => {
        const novosErros = { ...errosAtuais }
        delete novosErros[item.id]
        return novosErros
      })
    } catch (erro) {
      setErrosQuantidade((errosAtuais) => ({
        ...errosAtuais,
        [item.id]: erro.message,
      }))
    }
  }

  function removerItem(id) {
    removerJogo(id)
    setErrosQuantidade((errosAtuais) => {
      const novosErros = { ...errosAtuais }
      delete novosErros[id]
      return novosErros
    })
  }

  const total = itens.reduce((valor, item) => {
    const jogo = jogos[item.id]?.jogo
    return jogo ? valor + jogo.preco * item.quantidade : valor
  }, 0)
  const possuiJogoSemDetalhes = itens.some((item) => !jogos[item.id]?.jogo)

  return (
    <section>
      <header className="mb-4">
        <h1 className="display-5 fw-bold">Carrinho</h1>
        <p className="lead text-secondary">
          Confira os jogos e as quantidades selecionadas.
        </p>
      </header>

      {mensagemArmazenamento && (
        <div className="alert alert-warning alert-dismissible" role="alert">
          {mensagemArmazenamento}
          <button
            aria-label="Fechar mensagem"
            className="btn-close"
            onClick={dispensarMensagemArmazenamento}
            type="button"
          />
        </div>
      )}

      {carregando && (
        <p aria-live="polite" className="text-secondary" role="status">
          Atualizando os dados dos jogos...
        </p>
      )}

      {!carregando && itens.length === 0 && (
        <div className="text-center">
          <p className="mb-3">Seu carrinho está vazio.</p>
          <Link className="btn btn-primary" to="/">
            Voltar ao catálogo
          </Link>
        </div>
      )}

      {!carregando && itens.length > 0 && (
        <>
          {itens.map((item) => {
            const resultado = jogos[item.id]
            const jogo = resultado?.jogo
            const indisponivel = jogo && (!jogo.ativo || jogo.estoque <= 0)
            const quantidadeAcimaDoEstoque =
              jogo && item.quantidade > jogo.estoque
            const podeAdicionar =
              jogo &&
              jogo.ativo &&
              item.quantidade < 10 &&
              item.quantidade < jogo.estoque

            return (
              <article className="card mb-3" key={item.id}>
                <div className="card-body">
                  {jogo ? (
                    <div className="row align-items-center g-3">
                      <div className="col-12 col-md">
                        <h2 className="h5 mb-1">{jogo.nome}</h2>
                        <p className="mb-1 text-secondary">
                          Plataforma: {jogo.nomePlataforma}
                        </p>
                        <p className="mb-0 text-secondary">
                          Estoque atual: {jogo.estoque}
                        </p>
                      </div>
                      <div className="col-6 col-md-2">
                        <span className="d-block text-secondary">
                          Preço unitário
                        </span>
                        <strong>{formatarPreco(jogo.preco)}</strong>
                      </div>
                      <div className="col-6 col-md-2">
                        <label
                          className="form-label mb-1"
                          htmlFor={`quantidade-${item.id}`}
                        >
                          Quantidade
                        </label>
                        <input
                          aria-describedby={
                            errosQuantidade[item.id]
                              ? `erro-quantidade-${item.id}`
                              : undefined
                          }
                          className="form-control"
                          id={`quantidade-${item.id}`}
                          max="10"
                          min="1"
                          onChange={(evento) =>
                            atualizarQuantidade(evento, item, jogo)
                          }
                          type="number"
                          value={item.quantidade}
                        />
                      </div>
                      <div className="col-6 col-md-2">
                        <span className="d-block text-secondary">Subtotal</span>
                        <strong>
                          {formatarPreco(jogo.preco * item.quantidade)}
                        </strong>
                      </div>
                      <div className="col-6 col-md-auto">
                        <button
                          className="btn btn-outline-danger"
                          onClick={() => removerItem(item.id)}
                          type="button"
                        >
                          Remover
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                      <p className="mb-0 text-danger">
                        Não foi possível atualizar este jogo:{' '}
                        {resultado?.mensagemErro ??
                          'tente atualizar os dados novamente.'}
                      </p>
                      <button
                        className="btn btn-outline-danger"
                        onClick={() => removerItem(item.id)}
                        type="button"
                      >
                        Remover
                      </button>
                    </div>
                  )}

                  {errosQuantidade[item.id] && (
                    <p
                      className="mt-2 mb-0 text-danger"
                      id={`erro-quantidade-${item.id}`}
                      role="alert"
                    >
                      {errosQuantidade[item.id]}
                    </p>
                  )}
                  {jogo && indisponivel && (
                    <p className="mt-2 mb-0 text-danger" role="alert">
                      {!jogo.ativo
                        ? 'Este jogo não está disponível para venda.'
                        : 'Este jogo está esgotado.'}
                    </p>
                  )}
                  {jogo && quantidadeAcimaDoEstoque && !indisponivel && (
                    <p className="mt-2 mb-0 text-warning-emphasis" role="alert">
                      A quantidade selecionada supera o estoque atual. Reduza
                      para continuar.
                    </p>
                  )}

                  {jogo && (
                    <div className="mt-3 d-flex align-items-center gap-2">
                      <button
                        aria-label={`Diminuir quantidade de ${jogo.nome}`}
                        className="btn btn-sm btn-outline-secondary"
                        disabled={item.quantidade <= 1}
                        onClick={() =>
                          alterarQuantidade(
                            item.id,
                            item.quantidade - 1,
                            jogo.estoque,
                            jogo.ativo,
                          )
                        }
                        type="button"
                      >
                        −
                      </button>
                      <button
                        aria-label={`Aumentar quantidade de ${jogo.nome}`}
                        className="btn btn-sm btn-outline-secondary"
                        disabled={!podeAdicionar}
                        onClick={() =>
                          alterarQuantidade(
                            item.id,
                            item.quantidade + 1,
                            jogo.estoque,
                            jogo.ativo,
                          )
                        }
                        type="button"
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              </article>
            )
          })}

          {possuiJogoSemDetalhes && (
            <div className="alert alert-warning" role="alert">
              Alguns jogos não puderam ser atualizados e não entram no total.
              <button
                className="btn btn-sm btn-link"
                onClick={() => setTentativa((valor) => valor + 1)}
                type="button"
              >
                Tentar novamente
              </button>
            </div>
          )}

          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 border-top pt-3">
            <Link className="btn btn-outline-primary" to="/">
              Continuar comprando
            </Link>
            <p className="mb-0 fs-4 fw-bold">
              Total: {formatarPreco(total)}
            </p>
          </div>
        </>
      )}
    </section>
  )
}

export default Carrinho
